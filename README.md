# FindBack · 校园失物招领与智能匹配系统

学生可以登记遗失或捡到的物品，按类别、地点等条件查询，在候选列表中查看匹配原因，并提交认领申请。拾物发布者负责审核。

**技术栈**　Python · Flask · PyMongo · MongoDB · HTML / CSS / JavaScript

## 先看一个例子

初始数据里有一把在图书馆丢失的黑色折叠伞（`DEMO-I001`）。启动系统后，可以查看这条登记的[候选匹配结果](http://127.0.0.1:5000/api/items/DEMO-I001/matches)。

系统先筛选同类、登记方向相反且状态为 `open` 的记录，再按以下规则排序。

| 匹配条件 | 分值 |
| --- | ---: |
| 地点相同 | 40 |
| 两条记录都填写了颜色且颜色相同 | 30 |
| 拾取时间在丢失后 24 小时内（含边界） | 30 |

拾物登记 `DEMO-I002` 满足三个条件，得分 100。分数反映规则的符合程度，物品归属仍需审核确认。

## 数据库设计

业务库为 `campus_findback`。下表是初始化时的模拟数据，后续增删会改变实际数量。

| 集合 | 初始记录 | 用途 |
| --- | ---: | --- |
| `users` | 12 | 用户资料，使用 user_id 关联发布人、认领人和审核人 |
| `items` | 48 | 24 条失物与 24 条拾物登记，使用 type 区分方向 |
| `claims` | 12 | 6 条待审、4 条通过、2 条拒绝的申请 |

- 使用 MongoDB 文档校验限制必填字段、类型与状态值。
- 为类型、状态、类别、实际发生时间建立复合索引。认领申请使用部分唯一索引，限制每条拾物登记最多有一份通过的申请。
- 使用聚合查询统计登记类型、类别、地点和状态。验收脚本用两次 `$lookup` 将认领申请与物品、申请人关联。
- 认领成功数按通过的申请计算。初始数据中 8 条已解决登记对应 4 次成功认领。

## 本地运行

推荐 Python 3.11 与 MongoDB 8.0。以下命令在项目根目录的 Windows PowerShell 中执行。也可用 PyCharm 创建虚拟环境并安装 `requirements.txt` 中的依赖。

### 1. 安装依赖

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

依赖应包含 Flask、PyMongo 和 python-dotenv。

### 2. 配置个人数据库

启动 MongoDB，按照 [部署说明](docs/部署说明.md) 配置身份认证。初始化脚本要求使用在 `campus_findback` 中创建的 `findback` 账号，具有该库的 readWrite 和 dbAdmin 角色。

首次配置时，将根目录的 `.env.example` 复制为 `.env`，填写自己的密码。已有可用配置时保留原文件。

```dotenv
MONGODB_URI=mongodb://findback:REPLACE_WITH_ENCODED_PASSWORD@127.0.0.1:27017/campus_findback?authSource=campus_findback
DATABASE_NAME=campus_findback
```

本机 MongoDB 通常使用 27017。课程演示环境使用 SSH 隧道将 Windows 本机 27018 转发至虚拟机的 27017，按此方式连接时请改用 27018 并保持隧道开启。不要提交真实的 .env 文件。

### 3. 初始化与验收

首次使用空库时运行一次。已有业务数据时跳过此步骤。

```powershell
.\.venv\Scripts\python.exe campus_db/setup_database.py
```

以下脚本只读检查初始样例编号、校验规则、索引和一组跨集合关联。若主动删除了样例，对应的编号检查会失败。

```powershell
.\.venv\Scripts\python.exe campus_db/check_db.py
```

### 4. 启动网站

```powershell
.\.venv\Scripts\python.exe run.py
```

在浏览器中打开 [寻物大厅](http://127.0.0.1:5000/static/index.html#home)。通过 Flask 访问页面，不要直接双击 HTML 文件。也可打开 [数据统计接口](http://127.0.0.1:5000/api/stats) 核对结果。

## 代码入口

| 路径 | 内容 |
| --- | --- |
| `app/static/` | 前端页面、样式、交互与静态资源 |
| `app/api.py` | 物品管理、匹配、认领审核和统计接口 |
| `app/database.py`、`app/models.py` | 数据库连接、基础字段与校验规则 |
| `campus_db/` | 扩展集合设计、索引、样例数据、初始化和验收脚本 |
| `docs/` | 数据库设计、部署和验收资料 |
| `run.py` | Flask 启动入口 |

## 使用范围与来源

本项目用于本地课程演示，使用模拟用户和样例数据。演示身份切换不提供正式登录认证。请勿填写真实隐私信息或将调试服务直接暴露到公网。

项目基于 [ROHIT7773TRX/FindBack](https://github.com/ROHIT7773TRX/FindBack) 改编，保留上游 [MIT 许可及版权声明](LICENSE)。小组使用 AI 工具辅助开发，在原有数据模型与数据库连接基础上，扩展了认领记录、物品匹配字段、索引和验收流程，并开发了 Flask 接口和中文前端。

出现任何问题请借用AI工具进行处理与学习
