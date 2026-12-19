// 服务器暂无用户目录与选项接口。仅保留角色选择、枚举和地点字典。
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
const USERS = [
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
  ];
