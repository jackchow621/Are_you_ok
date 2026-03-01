# 你好吗 - 数据库模式设计文档

## 一、设计概述

- **系统/项目**：你好吗（每日签到与提醒）
- **目标数据库**：MySQL / PostgreSQL 通用关系型设计（以 MySQL 为参考）
- **设计原则**：
  - 满足第三范式（3NF）为主，核心业务字段不冗余
  - 适度为查询效率设计索引
  - 不做过度抽象，保持结构简单易维护
- **主要业务流程简述**：
  - 用户在小程序中点击「签到」按钮，系统记录当天签到
  - 若用户连续 **2 天未签到**，系统向用户指定邮箱发送提醒邮件，并记录发送日志

---

## 二、实体与表清单

| 实体/表名 | 描述 | 备注 |
|----------|------|------|
| `user` | 用户基础信息与通知邮箱 | 每个使用小程序的用户 |
| `checkin` | 用户每日签到记录 | 一天一条（每用户） |
| `notification` | 邮件通知发送记录 | 记录何时给谁发过什么 |

> 后期如果需要更复杂用户系统（多种登录方式、多个邮箱等），可以再扩展；当前保持最小实现。

---

## 三、表结构设计

### 1. 表：`user`

- **说明**：存储小程序用户的标识、昵称、通知邮箱等信息，是其他业务表的主关联对象。
- **建议**：如果小程序接入微信/开放平台，可增加 `wx_openid` / `unionid` 等字段。

字段定义：

| 字段名 | 类型 | 约束 | 默认值 | 描述 |
|--------|------|------|--------|------|
| `id` | BIGINT | PK, NOT NULL, AUTO_INCREMENT | - | 用户主键 ID |
| `nickname` | VARCHAR(50) | NULL | NULL | 昵称（可选） |
| `email` | VARCHAR(255) | NOT NULL | - | 用户的通知邮箱（必填） |
| `timezone` | VARCHAR(50) | NOT NULL | 'Asia/Shanghai' | 用户所在时区，用于计算「天」 |
| `created_at` | DATETIME / TIMESTAMP | NOT NULL | 当前时间 | 创建时间 |
| `updated_at` | DATETIME / TIMESTAMP | NOT NULL | 当前时间 | 更新时间（触发器或应用维护） |

索引设计：

- `PRIMARY KEY (id)`
- `UNIQUE KEY uk_user_email (email)` （如要求邮箱唯一，可加唯一约束）
- 非必需：`KEY idx_user_timezone (timezone)`（一般不用单独索引）

---

### 2. 表：`checkin`

- **说明**：记录用户每一天的签到行为，用于判断「是否连续 2 天未签到」。
- **业务约束**：
  - 一个用户在某个自然日（按用户时区计算）最多只有一条签到记录。
  - 查询场景：按用户、按日期范围查询最近签到情况。

字段定义：

| 字段名 | 类型 | 约束 | 默认值 | 描述 |
|--------|------|------|--------|------|
| `id` | BIGINT | PK, NOT NULL, AUTO_INCREMENT | - | 签到记录主键 ID |
| `user_id` | BIGINT | NOT NULL, FK → `user.id` | - | 对应用户 ID |
| `checkin_date` | DATE | NOT NULL | - | 签到日期（按用户时区计算后的自然日） |
| `created_at` | DATETIME / TIMESTAMP | NOT NULL | 当前时间 | 记录创建时间（实际点击的时间） |

约束与索引：

- `PRIMARY KEY (id)`
- `UNIQUE KEY uk_checkin_user_date (user_id, checkin_date)`  
  确保「每个用户每天只存在一条签到记录」。
- `KEY idx_checkin_user_date (user_id, checkin_date)`  
  便于按用户 + 日期范围快速查询最近签到情况（例如定时任务判断未签到天数）。

---

### 3. 表：`notification`

- **说明**：记录系统向用户发送的邮件通知，用于审计与防止重复发送。
- **本场景主要类型**：`missed_checkin_2days`（连续 2 天未签到的提醒）。

字段定义：

| 字段名 | 类型 | 约束 | 默认值 | 描述 |
|--------|------|------|--------|------|
| `id` | BIGINT | PK, NOT NULL, AUTO_INCREMENT | - | 通知记录主键 ID |
| `user_id` | BIGINT | NOT NULL, FK → `user.id` | - | 接收通知的用户 ID |
| `type` | VARCHAR(50) | NOT NULL | - | 通知类型，如 `missed_checkin_2days` |
| `status` | TINYINT / SMALLINT | NOT NULL | 0 | 发送状态：0=待发送,1=已发送,2=失败 等 |
| `subject` | VARCHAR(255) | NULL | NULL | 邮件标题（可选存储） |
| `content` | TEXT | NULL | NULL | 邮件正文或模板渲染结果（可选） |
| `error_message` | VARCHAR(500) | NULL | NULL | 发送失败时的错误信息 |
| `scheduled_at` | DATETIME / TIMESTAMP | NULL | NULL | 计划发送时间（有定时任务时可用） |
| `sent_at` | DATETIME / TIMESTAMP | NULL | NULL | 实际发送时间 |
| `created_at` | DATETIME / TIMESTAMP | NOT NULL | 当前时间 | 记录创建时间 |

约束与索引：

- `PRIMARY KEY (id)`
- `KEY idx_notification_user_type (user_id, type)`  
  便于查询某用户某类型通知的历史记录，例如避免短时间重复发送。
- `KEY idx_notification_status (status)`（如需要按状态批量查询待发送通知）

> 说明：邮件内容理论上可由模板系统动态生成，这里仅预留 `subject`/`content` 字段以便追溯，属于业务友好的冗余，不影响 3NF 下的关键数据约束。

---

## 四、实体关系与 ER 描述

### 数据库关系图（Mermaid ER 图）

```mermaid
erDiagram
    user ||--o{ checkin : "签到"
    user ||--o{ notification : "接收通知"
    user {
        bigint id PK
        varchar nickname
        varchar email
        varchar timezone
        datetime created_at
        datetime updated_at
    }
    checkin {
        bigint id PK
        bigint user_id FK
        date checkin_date
        datetime created_at
    }
    notification {
        bigint id PK
        bigint user_id FK
        varchar type
        smallint status
        varchar subject
        text content
        varchar error_message
        datetime scheduled_at
        datetime sent_at
        datetime created_at
    }
```

### 关系说明

- `user (1) -- (N) checkin`  
  一个用户对应多条签到记录：
  - `checkin.user_id` 外键指向 `user.id`
- `user (1) -- (N) notification`  
  一个用户可以收到多条通知：
  - `notification.user_id` 外键指向 `user.id`

简化关系表示：

- `user[id PK] 1 -- N checkin[id PK, user_id FK→user.id]`
- `user[id PK] 1 -- N notification[id PK, user_id FK→user.id]`

（物理层可根据团队习惯选择是否启用真正的 FK 约束；即便不用物理 FK，也应在文档与代码中严格遵守此逻辑外键关系。）

---

## 五、关键设计决策与说明

- **满足业务目标的最小表集合**：
  - 当前场景只需「记录每天签到」和「记录通知邮件」，因此仅三张表：`user`、`checkin`、`notification`，避免过度拆表。
- **如何判断“连续 2 天未签到”**：
  - 通过定时任务或后端逻辑：
    - 基于用户时区，将当前时间换算为用户本地日期；
    - 查询 `checkin` 表中该用户最近一次 `checkin_date`；
    - 若 `当前日期 - 最近签到日期 >= 2`，且最近一条 `notification` 记录中同类型通知未在近期发送，则创建一条 `notification` 记录并发送邮件。
  - 这类逻辑依赖 `checkin` 的 `(user_id, checkin_date)` 查询和 `notification` 的历史记录。
- **关于 3NF 与冗余**：
  - 主要业务字段（如签到日期、邮箱等）不在多表重复存储，满足第三范式；
  - `notification.subject` / `notification.content` 等字段属于业务上的「快照」，是为审计场景服务的轻微冗余，可接受并在设计说明中明确。
- **小程序场景性能考虑**：
  - 签到记录写入频率较高，但单条数据量小、结构简单；
  - 针对高频查询的字段（`checkin.user_id, checkin_date`，`notification.user_id, type`）添加索引，既保持读性能，又不过度索引；
  - 如未来用户量很大、签到表爆炸，可再考虑分区表或归档策略。
