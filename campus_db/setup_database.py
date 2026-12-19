"""仅在空的项目集合上安装。发现已有数据或不同规则时停止。"""
from design import SCHEMAS, INDEXES, KEYS, samples, connect
from check_db import verify


def install(db):
    data = samples()
    existing = {x["name"]:x for x in db.list_collections() if x["name"] in KEYS}
    # 先检查全部目标集合，确保存在数据时不会做部分写入。
    for name, info in existing.items():
        if info.get("type")!="collection" or db[name].find_one({},{'_id':1}) is not None:
            print(f"停止写入：{name} 已有数据或不是普通集合。若以前已安装，请运行 check_db.py。")
            return
        if info.get("options",{}).get("validator") != SCHEMAS[name]:
            print(f"停止写入：{name} 已有其他校验规则，请先核对，勿直接清空。")
            return
    for name, rules in SCHEMAS.items():
        if name not in existing:
            db.create_collection(name, validator=rules, validationLevel="strict", validationAction="error")
        for keys, options in INDEXES[name]:
            db[name].create_index(keys, **options)
    for name in KEYS:
        result = db[name].insert_many(data[name])
        print(name,"写入",len(result.inserted_ids),"条")
    verify(db)


if __name__ == "__main__":
    install(connect())
