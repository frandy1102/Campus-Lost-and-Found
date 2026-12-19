"""课程扩展，沿用 FindBack 的集合校验，在运行时组合，原文件不变。"""
from copy import deepcopy
from datetime import datetime
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from app.models import ITEMS_VALIDATION_SCHEMA, USERS_VALIDATION_SCHEMA

SCHEMAS = {"users": deepcopy(USERS_VALIDATION_SCHEMA), "items": deepcopy(ITEMS_VALIDATION_SCHEMA)}
FIELDS = SCHEMAS["items"]["$jsonSchema"]["properties"]
FIELDS.update({
    "color": {"bsonType": "string", "minLength": 1},
    "brand": {"bsonType": "string"},
    "incident_date": {"bsonType": "date"},
    "matched_item_id": {"bsonType": "string", "minLength": 1},
})
CLAIM_FIELDS = {
    "claim_id": {"bsonType": "string", "minLength": 1},
    "item_id": {"bsonType": "string", "minLength": 1},
    "claimant_id": {"bsonType": "string", "minLength": 1},
    "evidence": {"bsonType": "string", "minLength": 5},
    "status": {"enum": ["pending", "approved", "rejected"]},
    "created_at": {"bsonType": "date"},
    "reviewed_at": {"bsonType": "date"},
    "reviewer_id": {"bsonType": "string", "minLength": 1},
}
SCHEMAS["claims"] = {"$jsonSchema": {
    "bsonType": "object", "properties": CLAIM_FIELDS,
    "required": ["claim_id", "item_id", "claimant_id", "evidence", "status", "created_at"],
}}
KEYS = {"users": "user_id", "items": "item_id", "claims": "claim_id"}
INDEXES = {
    "users": [([("user_id", 1)], {"unique": True}), ([("email", 1)], {"unique": True})],
    "items": [
        ([("item_id", 1)], {"unique": True}),
        ([("type", 1), ("status", 1), ("category", 1), ("incident_date", -1)], {}),
        ([("reported_by", 1), ("date_reported", -1)], {}),
        ([("location", 1)], {}),
    ],
    "claims": [
        ([("claim_id", 1)], {"unique": True}),
        ([("item_id", 1), ("status", 1)], {}),
        ([("item_id", 1)], {"name": "one_approved_per_item", "unique": True,
                            "partialFilterExpression": {"status": "approved"}}),
    ],
}


def samples():
    data = json.loads(Path(__file__).with_name("sample_data.json").read_text(encoding="utf-8"))
    for name, key in KEYS.items():
        rows = data[name]
        if len(rows) != len({r[key] for r in rows}):
            raise ValueError(f"{name} 有重复编号")
        for r in rows:
            for field in ("created_at", "updated_at", "incident_date", "date_reported", "reviewed_at"):
                if field in r:
                    r[field] = datetime.fromisoformat(r[field].replace("Z", "+00:00"))
    return data


def connect():
    from app.database import get_db
    db = get_db()
    if db.name != "campus_findback":
        raise RuntimeError("请检查 .env 的 DATABASE_NAME，应为 campus_findback。")
    status = db.command("connectionStatus")
    identities = status["authInfo"]["authenticatedUsers"]
    if not any(u["db"] == db.name and u["user"] == "findback" for u in identities):
        raise RuntimeError("请检查 .env，使用 campus_findback 下的 findback 账号登录。")
    return db
