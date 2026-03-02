 # areyouok-backend - REST API 文档

## 1. 基础信息

- **Base URL（开发环境）**：`http://localhost:3000`
- **版本**：v1（当前通过路径和字段隐式区分，无单独 version 前缀）
- **认证方式**：无（后续可按需增加）

统一响应结构：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

- `code`：业务状态码，0 表示成功，非 0 表示失败
- `message`：人类可读的提示信息或错误码标识
- `data`：业务数据对象

## 2. 错误码

| code  | message            | HTTP 状态 | 说明                         |
|-------|--------------------|-----------|------------------------------|
| 0     | ok                 | 200       | 成功                         |
| 1001  | invalid_param      | 400       | 请求参数不合法               |
| 2001  | already_checked_in | 200       | 当日已签到                   |
| 3001  | internal_error     | 500       | 服务器内部错误               |

## 3. 接口列表

### 3.1 健康检查

- **方法**：GET  
- **路径**：`/health`  
- **说明**：用于探测服务是否正常运行。

#### 请求参数

无。

#### 响应示例

```json
{
  "status": "ok"
}
```

---

### 3.2 每日签到

- **方法**：POST  
- **路径**：`/api/checkin`  
- **说明**：用户点击前端「I'm OK」按钮时调用，用于记录当日签到。

#### 调用场景

- uni-app 首页 `pages/index/index` 中，用户填写姓名和联系人邮箱后点击「I'm OK」。

#### 请求头

- `Content-Type: application/json`

#### 请求体（Body JSON）

| 字段名   | 类型   | 必填 | 说明                                       |
|----------|--------|------|--------------------------------------------|
| nickname | string | 是   | 用户姓名                                   |
| email    | string | 是   | 联系人邮箱（用于接收连续 2 天未签到提醒） |

##### 请求示例

```json
{
  "nickname": "张三",
  "email": "contact@example.com"
}
```

#### 成功响应

当签到成功（当天首次签到）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "checkinDate": "2025-02-27"
  }
}
```

当当天已经签到过，再次调用会返回：

```json
{
  "code": 2001,
  "message": "already_checked_in",
  "data": {
    "checkinDate": "2025-02-27"
  }
}
```

#### 失败响应

参数非法（如邮箱格式错误、必填项缺失）：

```json
{
  "code": 1001,
  "message": "invalid_param"
}
```

服务器内部错误：

```json
{
  "code": 3001,
  "message": "internal_error"
}
```

## 4. 业务说明

### 4.1 用户与签到逻辑

- 后端以 **邮箱 email** 作为用户唯一标识：
  - 若数据库中不存在该邮箱的用户，则在 `user` 表中创建新用户；
  - 若存在，则更新 `nickname`（如发生变化）。
- 签到记录写入 `checkin` 表：
  - 每个用户每天最多一条记录（由 `(user_id, checkin_date)` 唯一约束保证）。
  - `checkinDate` 为自然日（按 `Asia/Shanghai` 时区计算）。

### 4.2 连续两天未签到邮件提醒

- 后端有一个定时任务（使用 `node-cron`），默认配置为：
  - **每天 09:00（Asia/Shanghai）** 执行一次；
  - 任务函数：`runMissedCheckinJob`。
- 任务逻辑：
  1. 针对每个用户，查找最近一次签到日期 `last_checkin_date`；
  2. 若 `today - last_checkin_date >= 2 天`，说明用户至少连续两天未签到；
  3. 检查今天是否已经为该用户插入过类型为 `missed_checkin_2days` 的通知：
     - 如果已存在，则不再重复发送；
     - 如果不存在，则发送一封邮件给该用户设置的邮箱，并在 `notification` 表中插入一条记录。
- 邮件内容示例：
  - 主题：`我连续2天都不好，快给我打个电话吧!`
  - 文本：`<昵称或“我”> 连续两天没有点击“I'm OK”按钮，请尽快联系我。`

> 注意：定时任务依赖服务常驻运行；如果部署在云函数或无状态环境，需要改用平台自带的定时触发功能。

## 5. 部署与配置

### 5.1 环境变量（.env）

请在 `areyouok-backend` 目录下创建 `.env` 文件，可参考 `.env.example`：

```ini
PORT=3000

# 数据库连接串（示例为假数据，请替换为你的实际值）
DB_URL=mysql://db_user:db_password@db.example.com:3306/areyouok

# 邮件服务配置（示例为假数据，请替换为你的实际值）
MAIL_HOST=smtp.example.com
MAIL_PORT=465
MAIL_SECURE=true
MAIL_USER=notify@example.com
MAIL_PASS=dummy_smtp_password
MAIL_FROM="你好吗提醒" <notify@example.com>

APP_TIMEZONE=Asia/Shanghai
```

> 提示：如果密码中包含特殊字符（如 `@`、`:` 等），建议使用 URL 编码后再写入 `DB_URL`。

### 5.2 启动方式

开发环境：

```bash
cd areyouok-backend
npm install
cp .env.example .env  # 然后修改为你的真实配置
npm run dev
```

生产环境：

```bash
cd areyouok-backend
npm install --production
NODE_ENV=production node index.js
```

部署时注意：

- 确保后端端口对前端可访问（如 `http://<server-ip>:3000`），并在微信小程序后台配置为 request 合法域名。
- 数据库需预先创建好，并已执行 `database_schema.sql` 创建表结构。
- 邮件服务需在提供商（QQ 邮箱、企业邮箱等）中开启 SMTP 并获取授权码。

