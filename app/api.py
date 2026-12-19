from datetime import datetime, timezone
from functools import wraps
from typing import Any, Dict, Optional

from flask import Blueprint, request, jsonify
from pymongo.errors import DuplicateKeyError

from .database import get_db
from .models import CATEGORIES, ITEM_TYPES, STATUSES

api = Blueprint("api", __name__, url_prefix="/api")

DEMO_USER_ID = "DEMO-U01"

def current_user_id() -> str:
    # TODO: 接入登录后从 session/token 取
    return request.headers.get("X-User-Id") or DEMO_USER_ID

def error(code: str, message: str, status: int):
    return jsonify({"code": code, "message": message}), status

def _parse_dt(value: Optional[str]) -> Optional[datetime]:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None

def _iso(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat()

LIST_PROJECTION = {
    "_id": 0,
    "item_id": 1, "item_name": 1, "category": 1, "type": 1,
    "description": 1, "location": 1, "date_reported": 1,
    "incident_date": 1, "status": 1, "reward": 1, "tags": 1,
    "color": 1, "brand": 1, "matched_item_id": 1, "reported_by": 1,
}

def _item_out(doc: Dict[str, Any]) -> Dict[str, Any]:
    """把 MongoDB 文档转成 JSON 友好结构（日期转 ISO）。"""
    out = {k: doc[k] for k in LIST_PROJECTION if k in doc and k != "_id"}
    for f in ("date_reported", "incident_date"):
        if f in out:
            out[f] = _iso(out[f]) if isinstance(out[f], datetime) else out[f]
    return out

# ===================== 1. GET /api/items =====================
@api.get("/items")
def list_items():
    db = get_db()
    q: Dict[str, Any] = {}
    if kw := request.args.get("keyword"):
        q["$or"] = [
            {"item_name": {"$regex": kw, "$options": "i"}},
            {"description": {"$regex": kw, "$options": "i"}},
            {"tags": {"$regex": kw, "$options": "i"}},
        ]
    for field in ("type", "category", "location", "status"):
        if v := request.args.get(field):
            q[field] = v

    try:
        page = max(1, int(request.args.get("page", 1)))
        page_size = max(1, min(100, int(request.args.get("page_size", 48))))
    except ValueError:
        return error("BAD_REQUEST", "分页参数不合法", 400)

    total = db.items.count_documents(q)
    cursor = (db.items.find(q, LIST_PROJECTION)
              .sort("date_reported", -1)
              .skip((page - 1) * page_size)
              .limit(page_size))
    items = [_item_out(d) for d in cursor]
    return jsonify({"total": total, "page": page, "page_size": page_size, "items": items})


# ===================== 2. GET /api/items/<id> =====================
@api.get("/items/<item_id>")
def get_item(item_id: str):
    db = get_db()
    doc = db.items.find_one({"item_id": item_id}, LIST_PROJECTION)
    if not doc:
        return error("NOT_FOUND", "记录不存在", 404)
    return jsonify(_item_out(doc))


# ===================== 3. POST /api/items =====================
@api.post("/items")
def create_item():
    p = request.get_json(silent=True) or {}
    required = ["item_name", "type", "category", "location", "description"]
    for f in required:
        if not p.get(f):
            return error("BAD_REQUEST", f"缺少字段 {f}", 400)
    if p["type"] not in ITEM_TYPES:
        return error("BAD_REQUEST", "type 必须是 lost 或 found", 400)
    if p["category"] not in CATEGORIES:
        return error("BAD_REQUEST", "category 不合法", 400)
    if not (2 <= len(p["item_name"]) <= 100):
        return error("BAD_REQUEST", "item_name 长度需 2-100", 400)
    if len(p["description"]) < 5:
        return error("BAD_REQUEST", "description 至少 5 个字符", 400)

    db = get_db()
    now = datetime.now(timezone.utc)
    # 生成 item_id：ITEM-YYYY-xxx
    seq = db.items.count_documents({}) + 1
    item_id = f"ITEM-{now.year}-{seq:03d}"
    while db.items.find_one({"item_id": item_id}):
        seq += 1
        item_id = f"ITEM-{now.year}-{seq:03d}"

    doc = {
        "item_id": item_id,
        "item_name": p["item_name"].strip(),
        "category": p["category"],
        "type": p["type"],
        "description": p["description"].strip(),
        "location": p["location"].strip(),
        "date_reported": now,
        "status": "open",                 # 新建固定 open，不信前端
        "reported_by": current_user_id(),
        "reward": float(p.get("reward", 0) or 0),
        "tags": p.get("tags") or [],
        "created_at": now,
        "updated_at": now,
    }
    if p.get("contact_email"):
        doc["contact_email"] = p["contact_email"].strip()
    if p.get("contact_phone"):
        doc["contact_phone"] = p["contact_phone"].strip()
    if p.get("color"):
        doc["color"] = p["color"].strip()
    if p.get("brand"):
        doc["brand"] = p["brand"].strip()
    if p.get("incident_date"):
        dt = _parse_dt(p["incident_date"])
        if dt is None:
            return error("BAD_REQUEST", "incident_date 格式不合法", 400)
        doc["incident_date"] = dt

    db.items.insert_one(doc)
    return jsonify(_item_out(doc)), 201


# ===================== 4. PATCH /api/items/<id> =====================
@api.patch("/items/<item_id>")
def update_item(item_id: str):
    db = get_db()
    doc = db.items.find_one({"item_id": item_id})
    if not doc:
        return error("NOT_FOUND", "记录不存在", 404)
    if doc["reported_by"] != current_user_id():
        return error("FORBIDDEN", "只能修改自己发布的登记", 403)

    p = request.get_json(silent=True) or {}
    if "item_id" in p:
        return error("BAD_REQUEST", "禁止修改编号", 400)

    allowed = {"item_name", "category", "description", "location",
               "contact_email", "contact_phone", "reward", "tags",
               "color", "brand", "incident_date"}
    updates: Dict[str, Any] = {}
    for k in allowed:
        if k in p:
            if k in ("item_name", "description") and len(str(p[k])) < (2 if k == "item_name" else 5):
                return error("BAD_REQUEST", f"{k} 长度不足", 400)
            updates[k] = p[k]

    # 状态：只允许关闭；禁止伪造 matched/resolved
    if "status" in p:
        if p["status"] == "closed":
            updates["status"] = "closed"
        else:
            return error("BAD_REQUEST", "只能将状态改为 closed", 400)

    if not updates:
        return error("BAD_REQUEST", "没有可更新的字段", 400)

    updates["updated_at"] = datetime.now(timezone.utc)
    db.items.update_one({"item_id": item_id}, {"$set": updates})
    return jsonify(_item_out(db.items.find_one({"item_id": item_id}, LIST_PROJECTION)))


# ===================== 5. DELETE /api/items/<id> =====================
@api.delete("/items/<item_id>")
def delete_item(item_id: str):
    db = get_db()
    doc = db.items.find_one({"item_id": item_id})
    if not doc:
        return error("NOT_FOUND", "记录不存在", 404)
    if doc["reported_by"] != current_user_id():
        return error("FORBIDDEN", "只能删除自己发布的登记", 403)
    if doc.get("status") in ("matched", "resolved"):
        return error("HAS_MATCH", "已匹配或已解决的记录不能删除，请改为关闭", 409)
    if db.claims.count_documents({"item_id": item_id}) > 0:
        return error("HAS_CLAIMS", "该登记已有认领申请，请改为关闭", 409)
    db.items.delete_one({"item_id": item_id})
    return jsonify({"item_id": item_id, "deleted": True})


# ===================== 6. GET /api/items/<id>/matches =====================
@api.get("/items/<item_id>/matches")
def get_matches(item_id: str):
    db = get_db()
    doc = db.items.find_one({"item_id": item_id})
    if not doc:
        return error("NOT_FOUND", "记录不存在", 404)

    opposite = "found" if doc["type"] == "lost" else "lost"
    candidates = list(db.items.find({
        "item_id": {"$ne": item_id},
        "type": opposite,
        "status": "open",
        "category": doc["category"],
    }))

    scored = []
    for c in candidates:
        score = 0
        reasons = []
        if c["category"] == doc["category"]:
            score += 0
        if c["location"] == doc["location"]:
            score += 40
            reasons.append("地点相同")
        if doc.get("color") and c.get("color") and c["color"] == doc["color"]:
            score += 30
            reasons.append("颜色相同")
        # 拾取时间在丢失后 24h 内（direction 取决于谁是 lost）
        lost_dt = doc.get("incident_date") if doc["type"] == "lost" else c.get("incident_date")
        found_dt = c.get("incident_date") if doc["type"] == "lost" else doc.get("incident_date")
        if lost_dt and found_dt and isinstance(lost_dt, datetime) and isinstance(found_dt, datetime):
            delta = (found_dt - lost_dt).total_seconds()
            if 0 <= delta <= 24 * 3600:
                score += 30
                reasons.append("拾取时间在丢失后 24 小时内")
        scored.append({
            "item_id": c["item_id"],
            "item_name": c["item_name"],
            "score": score,
            "reasons": reasons,
        })

    scored.sort(key=lambda x: (-x["score"], x["item_id"]))
    return jsonify({"item_id": item_id, "candidates": scored})


# ===================== 7. POST /api/claims =====================
@api.post("/claims")
def create_claim():
    p = request.get_json(silent=True) or {}
    item_id = p.get("item_id")
    evidence = (p.get("evidence") or "").strip()
    if not item_id or len(evidence) < 5:
        return error("BAD_REQUEST", "item_id 必填且 evidence 至少 5 个字符", 400)

    db = get_db()
    item = db.items.find_one({"item_id": item_id})
    if not item:
        return error("NOT_FOUND", "拾物登记不存在", 404)
    if item["type"] != "found":
        return error("BAD_REQUEST", "只能对拾物登记提交认领申请", 400)
    if item.get("status") in ("resolved", "closed"):
        return error("STATE_CONFLICT", "该登记已结束，不能申请", 409)

    now = datetime.now(timezone.utc)
    seq = db.claims.count_documents({}) + 1
    claim_id = f"CLAIM-{now.year}-{seq:03d}"
    while db.claims.find_one({"claim_id": claim_id}):
        seq += 1
        claim_id = f"CLAIM-{now.year}-{seq:03d}"

    doc = {
        "claim_id": claim_id,
        "item_id": item_id,
        "claimant_id": current_user_id(),
        "evidence": evidence,
        "status": "pending",
        "created_at": now,
    }
    db.claims.insert_one(doc)
    return jsonify({"claim_id": claim_id, "status": "pending"}), 201


# ===================== 8. GET /api/claims =====================
@api.get("/claims")
def list_claims():
    db = get_db()
    uid = current_user_id()
    # 当前用户：自己提交的申请，或自己发布的拾物上收到的申请
    my_item_ids = [d["item_id"] for d in db.items.find(
        {"reported_by": uid}, {"item_id": 1})]
    q = {"$or": [
        {"claimant_id": uid},
        {"item_id": {"$in": my_item_ids}},
    ]}
    rows = list(db.claims.find(q).sort("created_at", -1))

    # 关联 item_name / claimant_name
    item_ids = {r["item_id"] for r in rows}
    user_ids = {r["claimant_id"] for r in rows}
    items = {d["item_id"]: d["item_name"] for d in db.items.find({"item_id": {"$in": list(item_ids)}})}
    users = {d["user_id"]: d["name"] for d in db.users.find({"user_id": {"$in": list(user_ids)}})}

    out = []
    for r in rows:
        o = {
            "claim_id": r["claim_id"],
            "item_id": r["item_id"],
            "status": r["status"],
            "created_at": _iso(r["created_at"]),
            "item_name": items.get(r["item_id"], ""),
            "claimant_name": users.get(r["claimant_id"], ""),
        }
        if r.get("reviewed_at"):
            o["reviewed_at"] = _iso(r["reviewed_at"])
        out.append(o)
    return jsonify({"total": len(out), "items": out})


# ===================== 9. PATCH /api/claims/<id> =====================
@api.patch("/claims/<claim_id>")
def review_claim(claim_id: str):
    p = request.get_json(silent=True) or {}
    new_status = p.get("status")
    if new_status not in ("approved", "rejected"):
        return error("BAD_REQUEST", "status 只能是 approved 或 rejected", 400)

    db = get_db()
    claim = db.claims.find_one({"claim_id": claim_id})
    if not claim:
        return error("NOT_FOUND", "申请不存在", 404)

    item = db.items.find_one({"item_id": claim["item_id"]})
    if not item:
        return error("NOT_FOUND", "关联物品不存在", 404)

    uid = current_user_id()
    # 审核权限：拾物发布者可审；也可放宽为管理员
    if item["reported_by"] != uid:
        return error("FORBIDDEN", "只有拾物发布者可以审核", 403)
    if claim["claimant_id"] == uid:
        return error("FORBIDDEN", "不能审核自己的申请", 403)

    now = datetime.now(timezone.utc)
    try:
        db.claims.update_one(
            {"claim_id": claim_id, "status": "pending"},
            {"$set": {"status": new_status, "reviewer_id": uid, "reviewed_at": now}},
        )
    except DuplicateKeyError:
        return error("ALREADY_APPROVED", "这件物品已有通过的认领申请，请刷新列表。", 409)

    # 审批通过后：拾物与已关联的失物改为 resolved
    if new_status == "approved":
        db.items.update_one(
            {"item_id": item["item_id"]},
            {"$set": {"status": "resolved", "updated_at": now}},
        )
        if item.get("matched_item_id"):
            db.items.update_one(
                {"item_id": item["matched_item_id"]},
                {"$set": {"status": "resolved", "updated_at": now}},
            )

    return jsonify({"claim_id": claim_id, "status": new_status})


# ===================== 10. GET /api/stats =====================
@api.get("/stats")
def stats():
    db = get_db()
    total = db.items.count_documents({})

    def group(field):
        return {d["_id"]: d["n"] for d in db.items.aggregate([
            {"$group": {"_id": f"${field}", "n": {"$sum": 1}}}
        ])}

    claims_by_status = {d["_id"]: d["n"] for d in db.claims.aggregate([
        {"$group": {"_id": "$status", "n": {"$sum": 1}}}
    ])}

    return jsonify({
        "total_reports": total,
        "by_type": group("type"),
        "by_status": group("status"),
        "by_category": group("category"),
        "by_location": group("location"),
        "claims_by_status": claims_by_status,
    })