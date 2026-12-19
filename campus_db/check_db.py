"""只读验收。右键运行，不创建、不更新、不删除数据库记录。"""
from design import KEYS, SCHEMAS, INDEXES, samples, connect


def verify(db):
    data = samples()
    problems = []
    for name,key in KEYS.items():
        info = next(db.list_collections(filter={"name": name}), None)
        if info is None:
            problems.append(name+" 集合缺失")
            continue
        opts = info.get("options", {})
        if (opts.get("validator") != SCHEMAS[name] or opts.get("validationAction","error")!="error"
                or opts.get("validationLevel","strict")!="strict"):
            problems.append(name+" 校验规则与设计不一致")
        idx = list(db[name].list_indexes())
        for keys, options in INDEXES[name]:
            if not any(list(x["key"].items()) == keys and all(x.get(k)==v for k,v in options.items()) for x in idx):
                problems.append(f"{name} 缺少索引 {keys}")
        expected = [r[key] for r in data[name]]
        count = db[name].count_documents({key: {"$in": expected}})
        print(f"{name}：样例编号命中 {count}/{len(expected)}，集合总记录 {db[name].count_documents({})}")
        if count != len(expected):
            problems.append(name+" 样例不完整")
    if problems:
        raise RuntimeError("，".join(problems))
    result = list(db.claims.aggregate([
        {"$match":{"claim_id":"DEMO-C01"}},
        {"$lookup":{"from":"items","localField":"item_id","foreignField":"item_id","as":"item"}},
        {"$lookup":{"from":"users","localField":"claimant_id","foreignField":"user_id","as":"person"}},
        {"$unwind":"$item"}, {"$unwind":"$person"},
        {"$project":{"_id":0,"物品":"$item.item_name","申请人":"$person.name","审核结果":"$status"}}
    ]))
    if len(result)!=1:
        raise RuntimeError("DEMO-C01 的关联数据异常。")
    print("三集合关联查询",result[0])
    print("验收通过：样例编号、集合校验、指定索引与关联查询均已检查。")


if __name__ == "__main__":
    verify(connect())
