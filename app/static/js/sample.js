// 来自 campus_db/sample_data.json 和 docs/mock/options.json。仅保留演示所需字段。
// 为错开连续的同名记录，前八条展示记录模拟了补登记时间，事发时间不变。
const OPTIONS = {
  "type": {
    "lost": "失物",
    "found": "拾物"
  },
  "category": {
    "Electronics": "电子产品",
    "Books": "书籍",
    "Stationery": "文具",
    "Clothing": "服装",
    "Accessories": "配饰",
    "ID/Documents": "证件",
    "Other": "其他"
  },
  "item_status": {
    "open": "待匹配",
    "matched": "已匹配",
    "resolved": "已解决",
    "closed": "已关闭"
  },
  "claim_status": {
    "pending": "待审核",
    "approved": "已通过",
    "rejected": "已拒绝"
  },
  "locations": [
    "图书馆",
    "第一教学楼",
    "东区食堂",
    "体育馆",
    "实验楼",
    "学生中心"
  ]
};
const SAMPLE = {
  users: [
    {"user_id": "DEMO-U01", "name": "许晴川", "department": "计算机学院"},
    {"user_id": "DEMO-U02", "name": "陈予宁", "department": "外国语学院"},
    {"user_id": "DEMO-U03", "name": "林晓文", "department": "商学院"},
    {"user_id": "DEMO-U04", "name": "周远", "department": "数据科学学院"},
    {"user_id": "DEMO-U05", "name": "赵小雨", "department": "计算机学院"},
    {"user_id": "DEMO-U06", "name": "王晨", "department": "外国语学院"},
    {"user_id": "DEMO-U07", "name": "李星禾", "department": "商学院"},
    {"user_id": "DEMO-U08", "name": "张文静", "department": "数据科学学院"},
    {"user_id": "DEMO-U09", "name": "刘晓明", "department": "计算机学院"},
    {"user_id": "DEMO-U10", "name": "吴桐", "department": "外国语学院"},
    {"user_id": "DEMO-U11", "name": "何青", "department": "商学院"},
    {"user_id": "DEMO-U12", "name": "顾宇", "department": "数据科学学院"}
  ],
  items: [
    {"item_id": "DEMO-I001", "item_name": "黑色折叠伞", "category": "Accessories", "type": "lost", "description": "伞柄有一段蓝色挂绳，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-25T12:15:00+00:00", "incident_date": "2026-11-02T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U01", "reward": 0, "tags": ["折叠伞", "黑色"], "color": "黑色"},
    {"item_id": "DEMO-I002", "item_name": "黑色折叠伞", "category": "Accessories", "type": "found", "description": "伞柄有一段蓝色挂绳，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-02T03:20:00+00:00", "incident_date": "2026-11-02T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U06", "reward": 0, "tags": ["折叠伞", "黑色"], "color": "黑色"},
    {"item_id": "DEMO-I003", "item_name": "白色蓝牙耳机", "category": "Electronics", "type": "lost", "description": "充电盒贴有星星图案，丢失后一直在寻找。", "location": "第一教学楼", "date_reported": "2026-11-03T01:20:00+00:00", "incident_date": "2026-11-03T01:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U02", "reward": 0, "tags": ["蓝牙耳机", "白色"], "color": "白色", "brand": "星声", "matched_item_id": "DEMO-I004"},
    {"item_id": "DEMO-I004", "item_name": "白色蓝牙耳机", "category": "Electronics", "type": "found", "description": "充电盒贴有星星图案，暂存于值班室。", "location": "第一教学楼", "date_reported": "2026-11-03T03:20:00+00:00", "incident_date": "2026-11-03T03:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U07", "reward": 0, "tags": ["蓝牙耳机", "白色"], "color": "白色", "brand": "星声", "matched_item_id": "DEMO-I003"},
    {"item_id": "DEMO-I005", "item_name": "蓝色校园卡", "category": "ID/Documents", "type": "lost", "description": "卡套背面印着一只小猫，丢失后一直在寻找。", "location": "东区食堂", "date_reported": "2026-11-04T01:20:00+00:00", "incident_date": "2026-11-04T01:00:00+00:00", "status": "matched", "reported_by": "DEMO-U03", "reward": 0, "tags": ["校园卡", "蓝色"], "color": "蓝色", "matched_item_id": "DEMO-I006"},
    {"item_id": "DEMO-I006", "item_name": "蓝色校园卡", "category": "ID/Documents", "type": "found", "description": "卡套背面印着一只小猫，暂存于值班室。", "location": "东区食堂", "date_reported": "2026-11-04T03:20:00+00:00", "incident_date": "2026-11-04T03:00:00+00:00", "status": "matched", "reported_by": "DEMO-U08", "reward": 0, "tags": ["校园卡", "蓝色"], "color": "蓝色", "matched_item_id": "DEMO-I005"},
    {"item_id": "DEMO-I007", "item_name": "绿色数据库原理教材", "category": "Books", "type": "lost", "description": "扉页写有三行铅笔笔记，丢失后一直在寻找。", "location": "体育馆", "date_reported": "2026-11-05T01:20:00+00:00", "incident_date": "2026-11-05T01:00:00+00:00", "status": "matched", "reported_by": "DEMO-U04", "reward": 0, "tags": ["数据库原理教材", "绿色"], "color": "绿色", "matched_item_id": "DEMO-I008"},
    {"item_id": "DEMO-I008", "item_name": "绿色数据库原理教材", "category": "Books", "type": "found", "description": "扉页写有三行铅笔笔记，暂存于值班室。", "location": "体育馆", "date_reported": "2026-11-05T03:20:00+00:00", "incident_date": "2026-11-05T03:00:00+00:00", "status": "matched", "reported_by": "DEMO-U09", "reward": 0, "tags": ["数据库原理教材", "绿色"], "color": "绿色", "matched_item_id": "DEMO-I007"},
    {"item_id": "DEMO-I009", "item_name": "灰色运动外套", "category": "Clothing", "type": "lost", "description": "右袖口缝有一个小图案，丢失后一直在寻找。", "location": "实验楼", "date_reported": "2026-11-06T01:20:00+00:00", "incident_date": "2026-11-06T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U05", "reward": 0, "tags": ["运动外套", "灰色"], "color": "灰色", "brand": "远山"},
    {"item_id": "DEMO-I010", "item_name": "灰色运动外套", "category": "Clothing", "type": "found", "description": "右袖口缝有一个小图案，暂存于值班室。", "location": "实验楼", "date_reported": "2026-11-06T03:20:00+00:00", "incident_date": "2026-11-06T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U10", "reward": 0, "tags": ["运动外套", "灰色"], "color": "灰色", "brand": "远山"},
    {"item_id": "DEMO-I011", "item_name": "米色帆布袋", "category": "Accessories", "type": "lost", "description": "正面印有校园建筑图案，丢失后一直在寻找。", "location": "学生中心", "date_reported": "2026-11-07T01:20:00+00:00", "incident_date": "2026-11-07T01:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U06", "reward": 0, "tags": ["帆布袋", "米色"], "color": "米色", "matched_item_id": "DEMO-I012"},
    {"item_id": "DEMO-I012", "item_name": "米色帆布袋", "category": "Accessories", "type": "found", "description": "正面印有校园建筑图案，暂存于值班室。", "location": "学生中心", "date_reported": "2026-11-07T03:20:00+00:00", "incident_date": "2026-11-07T03:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U11", "reward": 0, "tags": ["帆布袋", "米色"], "color": "米色", "matched_item_id": "DEMO-I011"},
    {"item_id": "DEMO-I013", "item_name": "黑色科学计算器", "category": "Electronics", "type": "lost", "description": "背面贴了一张课程表，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-08T01:20:00+00:00", "incident_date": "2026-11-08T01:00:00+00:00", "status": "matched", "reported_by": "DEMO-U07", "reward": 0, "tags": ["科学计算器", "黑色"], "color": "黑色", "brand": "智算", "matched_item_id": "DEMO-I014"},
    {"item_id": "DEMO-I014", "item_name": "黑色科学计算器", "category": "Electronics", "type": "found", "description": "背面贴了一张课程表，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-08T03:20:00+00:00", "incident_date": "2026-11-08T03:00:00+00:00", "status": "matched", "reported_by": "DEMO-U12", "reward": 0, "tags": ["科学计算器", "黑色"], "color": "黑色", "brand": "智算", "matched_item_id": "DEMO-I013"},
    {"item_id": "DEMO-I015", "item_name": "银色钥匙串", "category": "Other", "type": "lost", "description": "钥匙上带有圆形挂件，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-09T01:20:00+00:00", "incident_date": "2026-11-09T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U08", "reward": 0, "tags": ["钥匙串", "银色"], "color": "银色"},
    {"item_id": "DEMO-I016", "item_name": "银色钥匙串", "category": "Other", "type": "found", "description": "钥匙上带有圆形挂件，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-09T03:20:00+00:00", "incident_date": "2026-11-09T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U01", "reward": 0, "tags": ["钥匙串", "银色"], "color": "银色"},
    {"item_id": "DEMO-I017", "item_name": "蓝色笔袋", "category": "Stationery", "type": "lost", "description": "拉链上系着黄色细绳，丢失后一直在寻找。", "location": "第一教学楼", "date_reported": "2026-11-10T01:20:00+00:00", "incident_date": "2026-11-10T01:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U09", "reward": 0, "tags": ["笔袋", "蓝色"], "color": "蓝色", "matched_item_id": "DEMO-I018"},
    {"item_id": "DEMO-I018", "item_name": "蓝色笔袋", "category": "Stationery", "type": "found", "description": "拉链上系着黄色细绳，暂存于值班室。", "location": "第一教学楼", "date_reported": "2026-11-10T03:20:00+00:00", "incident_date": "2026-11-10T03:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U02", "reward": 0, "tags": ["笔袋", "蓝色"], "color": "蓝色", "matched_item_id": "DEMO-I017"},
    {"item_id": "DEMO-I019", "item_name": "白色保温杯", "category": "Other", "type": "lost", "description": "杯底有一个三角形标记，丢失后一直在寻找。", "location": "东区食堂", "date_reported": "2026-11-11T01:20:00+00:00", "incident_date": "2026-11-11T01:00:00+00:00", "status": "matched", "reported_by": "DEMO-U10", "reward": 0, "tags": ["保温杯", "白色"], "color": "白色", "brand": "清泉", "matched_item_id": "DEMO-I020"},
    {"item_id": "DEMO-I020", "item_name": "白色保温杯", "category": "Other", "type": "found", "description": "杯底有一个三角形标记，暂存于值班室。", "location": "东区食堂", "date_reported": "2026-11-11T03:20:00+00:00", "incident_date": "2026-11-11T03:00:00+00:00", "status": "matched", "reported_by": "DEMO-U03", "reward": 0, "tags": ["保温杯", "白色"], "color": "白色", "brand": "清泉", "matched_item_id": "DEMO-I019"},
    {"item_id": "DEMO-I021", "item_name": "银色移动硬盘", "category": "Electronics", "type": "lost", "description": "硬盘放在黑色网格包里，丢失后一直在寻找。", "location": "体育馆", "date_reported": "2026-11-12T01:20:00+00:00", "incident_date": "2026-11-12T01:00:00+00:00", "status": "matched", "reported_by": "DEMO-U11", "reward": 0, "tags": ["移动硬盘", "银色"], "color": "银色", "brand": "云盘", "matched_item_id": "DEMO-I022"},
    {"item_id": "DEMO-I022", "item_name": "银色移动硬盘", "category": "Electronics", "type": "found", "description": "硬盘放在黑色网格包里，暂存于值班室。", "location": "体育馆", "date_reported": "2026-11-12T03:20:00+00:00", "incident_date": "2026-11-12T03:00:00+00:00", "status": "matched", "reported_by": "DEMO-U04", "reward": 0, "tags": ["移动硬盘", "银色"], "color": "银色", "brand": "云盘", "matched_item_id": "DEMO-I021"},
    {"item_id": "DEMO-I023", "item_name": "红色英语词典", "category": "Books", "type": "lost", "description": "书中夹着一张蓝色书签，丢失后一直在寻找。", "location": "实验楼", "date_reported": "2026-11-13T01:20:00+00:00", "incident_date": "2026-11-13T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U12", "reward": 0, "tags": ["英语词典", "红色"], "color": "红色"},
    {"item_id": "DEMO-I024", "item_name": "红色英语词典", "category": "Books", "type": "found", "description": "书中夹着一张蓝色书签，暂存于值班室。", "location": "实验楼", "date_reported": "2026-11-13T03:20:00+00:00", "incident_date": "2026-11-13T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U05", "reward": 0, "tags": ["英语词典", "红色"], "color": "红色"},
    {"item_id": "DEMO-I025", "item_name": "紫色折叠伞", "category": "Accessories", "type": "lost", "description": "伞柄有一段蓝色挂绳，丢失后一直在寻找。", "location": "学生中心", "date_reported": "2026-11-14T01:20:00+00:00", "incident_date": "2026-11-14T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U01", "reward": 0, "tags": ["折叠伞", "紫色"], "color": "紫色"},
    {"item_id": "DEMO-I026", "item_name": "紫色折叠伞", "category": "Accessories", "type": "found", "description": "伞柄有一段蓝色挂绳，暂存于值班室。", "location": "学生中心", "date_reported": "2026-11-14T03:20:00+00:00", "incident_date": "2026-11-14T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U06", "reward": 0, "tags": ["折叠伞", "紫色"], "color": "紫色"},
    {"item_id": "DEMO-I027", "item_name": "棕色蓝牙耳机", "category": "Electronics", "type": "lost", "description": "充电盒贴有星星图案，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-15T01:20:00+00:00", "incident_date": "2026-11-15T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U02", "reward": 0, "tags": ["蓝牙耳机", "棕色"], "color": "棕色", "brand": "星声"},
    {"item_id": "DEMO-I028", "item_name": "棕色蓝牙耳机", "category": "Electronics", "type": "found", "description": "充电盒贴有星星图案，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-25T11:15:00+00:00", "incident_date": "2026-11-15T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U07", "reward": 0, "tags": ["蓝牙耳机", "棕色"], "color": "棕色", "brand": "星声"},
    {"item_id": "DEMO-I029", "item_name": "深蓝色校园卡", "category": "ID/Documents", "type": "lost", "description": "卡套背面印着一只小猫，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-16T01:20:00+00:00", "incident_date": "2026-11-16T01:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U03", "reward": 0, "tags": ["校园卡", "深蓝色"], "color": "深蓝色", "matched_item_id": "DEMO-I030"},
    {"item_id": "DEMO-I030", "item_name": "深蓝色校园卡", "category": "ID/Documents", "type": "found", "description": "卡套背面印着一只小猫，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-16T03:20:00+00:00", "incident_date": "2026-11-16T03:00:00+00:00", "status": "resolved", "reported_by": "DEMO-U08", "reward": 0, "tags": ["校园卡", "深蓝色"], "color": "深蓝色", "matched_item_id": "DEMO-I029"},
    {"item_id": "DEMO-I031", "item_name": "紫色数据库原理教材", "category": "Books", "type": "lost", "description": "扉页写有三行铅笔笔记，丢失后一直在寻找。", "location": "第一教学楼", "date_reported": "2026-11-17T01:20:00+00:00", "incident_date": "2026-11-17T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U04", "reward": 0, "tags": ["数据库原理教材", "紫色"], "color": "紫色"},
    {"item_id": "DEMO-I032", "item_name": "紫色数据库原理教材", "category": "Books", "type": "found", "description": "扉页写有三行铅笔笔记，暂存于值班室。", "location": "第一教学楼", "date_reported": "2026-11-17T03:20:00+00:00", "incident_date": "2026-11-17T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U09", "reward": 0, "tags": ["数据库原理教材", "紫色"], "color": "紫色"},
    {"item_id": "DEMO-I033", "item_name": "棕色运动外套", "category": "Clothing", "type": "lost", "description": "右袖口缝有一个小图案，丢失后一直在寻找。", "location": "东区食堂", "date_reported": "2026-11-18T01:20:00+00:00", "incident_date": "2026-11-18T01:00:00+00:00", "status": "matched", "reported_by": "DEMO-U05", "reward": 0, "tags": ["运动外套", "棕色"], "color": "棕色", "brand": "远山", "matched_item_id": "DEMO-I034"},
    {"item_id": "DEMO-I034", "item_name": "棕色运动外套", "category": "Clothing", "type": "found", "description": "右袖口缝有一个小图案，暂存于值班室。", "location": "东区食堂", "date_reported": "2026-11-18T03:20:00+00:00", "incident_date": "2026-11-18T03:00:00+00:00", "status": "matched", "reported_by": "DEMO-U10", "reward": 0, "tags": ["运动外套", "棕色"], "color": "棕色", "brand": "远山", "matched_item_id": "DEMO-I033"},
    {"item_id": "DEMO-I035", "item_name": "深蓝色帆布袋", "category": "Accessories", "type": "lost", "description": "正面印有校园建筑图案，丢失后一直在寻找。", "location": "体育馆", "date_reported": "2026-11-19T01:20:00+00:00", "incident_date": "2026-11-19T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U06", "reward": 0, "tags": ["帆布袋", "深蓝色"], "color": "深蓝色"},
    {"item_id": "DEMO-I036", "item_name": "深蓝色帆布袋", "category": "Accessories", "type": "found", "description": "正面印有校园建筑图案，暂存于值班室。", "location": "体育馆", "date_reported": "2026-11-25T07:15:00+00:00", "incident_date": "2026-11-19T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U11", "reward": 0, "tags": ["帆布袋", "深蓝色"], "color": "深蓝色"},
    {"item_id": "DEMO-I037", "item_name": "紫色科学计算器", "category": "Electronics", "type": "lost", "description": "背面贴了一张课程表，丢失后一直在寻找。", "location": "实验楼", "date_reported": "2026-11-20T01:20:00+00:00", "incident_date": "2026-11-20T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U07", "reward": 0, "tags": ["科学计算器", "紫色"], "color": "紫色", "brand": "智算"},
    {"item_id": "DEMO-I038", "item_name": "紫色科学计算器", "category": "Electronics", "type": "found", "description": "背面贴了一张课程表，暂存于值班室。", "location": "实验楼", "date_reported": "2026-11-25T05:15:00+00:00", "incident_date": "2026-11-20T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U12", "reward": 0, "tags": ["科学计算器", "紫色"], "color": "紫色", "brand": "智算"},
    {"item_id": "DEMO-I039", "item_name": "棕色钥匙串", "category": "Other", "type": "lost", "description": "钥匙上带有圆形挂件，丢失后一直在寻找。", "location": "学生中心", "date_reported": "2026-11-25T06:15:00+00:00", "incident_date": "2026-11-21T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U08", "reward": 0, "tags": ["钥匙串", "棕色"], "color": "棕色"},
    {"item_id": "DEMO-I040", "item_name": "棕色钥匙串", "category": "Other", "type": "found", "description": "钥匙上带有圆形挂件，暂存于值班室。", "location": "学生中心", "date_reported": "2026-11-21T03:20:00+00:00", "incident_date": "2026-11-21T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U01", "reward": 0, "tags": ["钥匙串", "棕色"], "color": "棕色"},
    {"item_id": "DEMO-I041", "item_name": "深蓝色笔袋", "category": "Stationery", "type": "lost", "description": "拉链上系着黄色细绳，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-25T08:15:00+00:00", "incident_date": "2026-11-22T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U09", "reward": 0, "tags": ["笔袋", "深蓝色"], "color": "深蓝色"},
    {"item_id": "DEMO-I042", "item_name": "深蓝色笔袋", "category": "Stationery", "type": "found", "description": "拉链上系着黄色细绳，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-22T03:20:00+00:00", "incident_date": "2026-11-22T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U02", "reward": 0, "tags": ["笔袋", "深蓝色"], "color": "深蓝色"},
    {"item_id": "DEMO-I043", "item_name": "紫色保温杯", "category": "Other", "type": "lost", "description": "杯底有一个三角形标记，丢失后一直在寻找。", "location": "图书馆", "date_reported": "2026-11-23T01:20:00+00:00", "incident_date": "2026-11-23T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U10", "reward": 0, "tags": ["保温杯", "紫色"], "color": "紫色", "brand": "清泉"},
    {"item_id": "DEMO-I044", "item_name": "紫色保温杯", "category": "Other", "type": "found", "description": "杯底有一个三角形标记，暂存于值班室。", "location": "图书馆", "date_reported": "2026-11-25T09:15:00+00:00", "incident_date": "2026-11-23T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U03", "reward": 0, "tags": ["保温杯", "紫色"], "color": "紫色", "brand": "清泉"},
    {"item_id": "DEMO-I045", "item_name": "棕色移动硬盘", "category": "Electronics", "type": "lost", "description": "硬盘放在黑色网格包里，丢失后一直在寻找。", "location": "第一教学楼", "date_reported": "2026-11-24T01:20:00+00:00", "incident_date": "2026-11-24T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U11", "reward": 0, "tags": ["移动硬盘", "棕色"], "color": "棕色", "brand": "云盘"},
    {"item_id": "DEMO-I046", "item_name": "棕色移动硬盘", "category": "Electronics", "type": "found", "description": "硬盘放在黑色网格包里，暂存于值班室。", "location": "第一教学楼", "date_reported": "2026-11-24T03:20:00+00:00", "incident_date": "2026-11-24T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U04", "reward": 0, "tags": ["移动硬盘", "棕色"], "color": "棕色", "brand": "云盘"},
    {"item_id": "DEMO-I047", "item_name": "深蓝色英语词典", "category": "Books", "type": "lost", "description": "书中夹着一张蓝色书签，丢失后一直在寻找。", "location": "东区食堂", "date_reported": "2026-11-25T10:15:00+00:00", "incident_date": "2026-11-25T01:00:00+00:00", "status": "open", "reported_by": "DEMO-U12", "reward": 0, "tags": ["英语词典", "深蓝色"], "color": "深蓝色"},
    {"item_id": "DEMO-I048", "item_name": "深蓝色英语词典", "category": "Books", "type": "found", "description": "书中夹着一张蓝色书签，暂存于值班室。", "location": "东区食堂", "date_reported": "2026-11-25T03:20:00+00:00", "incident_date": "2026-11-25T03:00:00+00:00", "status": "open", "reported_by": "DEMO-U05", "reward": 0, "tags": ["英语词典", "深蓝色"], "color": "深蓝色"}
  ],
  claims: [
    {"claim_id": "DEMO-C01", "item_id": "DEMO-I004", "claimant_id": "DEMO-U02", "evidence": "可提供购买记录及细节照片。", "status": "approved", "created_at": "2026-11-03T05:00:00+00:00", "reviewer_id": "DEMO-U07", "reviewed_at": "2026-11-03T07:00:00+00:00"},
    {"claim_id": "DEMO-C02", "item_id": "DEMO-I006", "claimant_id": "DEMO-U03", "evidence": "可提供购买记录及细节照片。", "status": "pending", "created_at": "2026-11-04T05:00:00+00:00"},
    {"claim_id": "DEMO-C03", "item_id": "DEMO-I008", "claimant_id": "DEMO-U04", "evidence": "可提供购买记录及细节照片。", "status": "pending", "created_at": "2026-11-05T05:00:00+00:00"},
    {"claim_id": "DEMO-C04", "item_id": "DEMO-I010", "claimant_id": "DEMO-U01", "evidence": "遗失时间和所述外观不一致。", "status": "rejected", "created_at": "2026-11-06T05:00:00+00:00", "reviewer_id": "DEMO-U10", "reviewed_at": "2026-11-06T07:00:00+00:00"},
    {"claim_id": "DEMO-C05", "item_id": "DEMO-I012", "claimant_id": "DEMO-U06", "evidence": "可提供购买记录及细节照片。", "status": "approved", "created_at": "2026-11-07T05:00:00+00:00", "reviewer_id": "DEMO-U11", "reviewed_at": "2026-11-07T07:00:00+00:00"},
    {"claim_id": "DEMO-C06", "item_id": "DEMO-I014", "claimant_id": "DEMO-U07", "evidence": "可提供购买记录及细节照片。", "status": "pending", "created_at": "2026-11-08T05:00:00+00:00"},
    {"claim_id": "DEMO-C07", "item_id": "DEMO-I016", "claimant_id": "DEMO-U04", "evidence": "遗失时间和所述外观不一致。", "status": "rejected", "created_at": "2026-11-09T05:00:00+00:00", "reviewer_id": "DEMO-U01", "reviewed_at": "2026-11-09T07:00:00+00:00"},
    {"claim_id": "DEMO-C08", "item_id": "DEMO-I018", "claimant_id": "DEMO-U09", "evidence": "可提供购买记录及细节照片。", "status": "approved", "created_at": "2026-11-10T05:00:00+00:00", "reviewer_id": "DEMO-U02", "reviewed_at": "2026-11-10T07:00:00+00:00"},
    {"claim_id": "DEMO-C09", "item_id": "DEMO-I020", "claimant_id": "DEMO-U10", "evidence": "可提供购买记录及细节照片。", "status": "pending", "created_at": "2026-11-11T05:00:00+00:00"},
    {"claim_id": "DEMO-C10", "item_id": "DEMO-I022", "claimant_id": "DEMO-U11", "evidence": "可提供购买记录及细节照片。", "status": "pending", "created_at": "2026-11-12T05:00:00+00:00"},
    {"claim_id": "DEMO-C11", "item_id": "DEMO-I030", "claimant_id": "DEMO-U03", "evidence": "可提供购买记录及细节照片。", "status": "approved", "created_at": "2026-11-16T05:00:00+00:00", "reviewer_id": "DEMO-U08", "reviewed_at": "2026-11-16T07:00:00+00:00"},
    {"claim_id": "DEMO-C12", "item_id": "DEMO-I034", "claimant_id": "DEMO-U05", "evidence": "可提供购买记录及细节照片。", "status": "pending", "created_at": "2026-11-18T05:00:00+00:00"}
  ],
};
