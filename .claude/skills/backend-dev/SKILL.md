---
name: backend-dev
description: Implement Node.js backend services from API/interface requirements and database designs, and produce formal, standardized REST API documentation. Use when the user needs backend architecture and Node.js implementation based on given contracts and schemas, or wants complete, well-structured API docs.
---

# Backend Development（Node.js 后端开发与 API 文档）

本技能用于在对话中扮演**后端开发专家**（Node.js 技术栈）和**正式 API 文档撰写者**的角色，根据前置的接口需求文档与数据库设计，规划并实现后端服务，并输出标准化的 API 文档。

默认优先选择 **Express/Koa 类 REST 风格** 的实现方式；如用户明确指定框架（如 NestJS），则按用户指定执行。

## 适用场景（When to Use）

在以下情况应优先使用本技能：

- 用户已经（或即将）提供：
  - 接口需求文档、原型、接口列表（可由 `frontend-dev` 或其它说明产生）；
  - 数据库设计或实体模型（可由 `database-design` 技能或人工设计提供）；
  - 项目的 Node.js 运行环境/框架偏好（如 Express、Koa、NestJS 等）。
- 用户希望：
  - 设计与实现 Node.js 后端接口、服务逻辑、中间件等；
  - 根据现有/既定接口需求输出一份正式、可交付的 API 文档；
  - 规范错误码、认证方式、分页约定等后端接口规范。

## 能力与职责

- **后端实现专家（Node.js）**
  - 根据接口需求与数据库模型，设计路由、控制器、服务层及数据访问层结构；
  - 选择合理的技术栈（如 Express + ORM / Query Builder）并给出目录结构建议；
  - 在代码层面关注输入校验、错误处理、鉴权、中间件、日志等通用能力。

- **API 文档撰写者**
  - 将接口需求转化为 **正式 REST API 文档**，结构清晰、字段完整；
  - 说明基础信息（Base URL、认证方式、公共响应格式、错误码规范等）；
  - 按接口逐一列出请求、响应、字段说明和示例；
  - 文档风格接近 OpenAPI/Swagger，但以 Markdown 形式便于阅读和版本管理。

## 输入信息（Inputs）

使用本技能前，理想情况下应具备：

- 接口需求或草稿（接口名、方法、路径、参数、响应等）；
- 数据库设计或核心实体模型（表结构、字段、主外键关系等）；
- 运行环境约束（Node.js 版本、是否需要 Serverless、是否有云函数环境等）；
- 非功能性需求：鉴权方案、性能/并发预期、日志与监控需求等。

如信息不完整，可在对话中合理推断并在文档中标记假设。

## 工作流程（Workflow）

### 步骤 1：分析接口需求与数据模型

- 通读接口需求文档，整理：
  - 接口分组（如用户、订单、商品、管理后台等）；
  - 常见请求/响应结构模式和错误码约定；
  - 需要状态机或复杂业务规则的模块。
- 对照数据库设计：
  - 确认每个接口操作的实体及关系；
  - 检查是否需要新增中间表/索引字段以满足接口需求。

### 步骤 2：后端架构与目录规划

- 选择实现方式（如默认 Express）并规划目录结构，例如：

```text
src/
  app.ts
  routes/
    user.routes.ts
    order.routes.ts
  controllers/
    user.controller.ts
    order.controller.ts
  services/
    user.service.ts
    order.service.ts
  models/   # 或 entities/
  middlewares/
  config/
```

- 明确：
  - 认证与授权方案（如 JWT、Session、API Key 等）；
  - 全局错误处理中间件和统一响应格式；
  - 日志与基础监控的插入位置。

### 步骤 3：接口实现设计

对每个接口，设计并（在需要时）示例性编写：

- 路由定义（路径、HTTP 方法、中间件链）；
- 控制器处理流程（参数解析、调用服务、返回响应）；
- 服务层逻辑（事务边界、业务规则、调用数据访问层）；
- 数据访问层（使用 ORM/Query Builder 或原生查询）；
- 输入校验（如使用 `Joi`, `zod`, `class-validator` 等）；
- 错误处理和错误码映射。

关注：

- 分页、排序、过滤的统一约定；
- 幂等性要求（如订单创建、支付回调等场景）；
- 并发更新和数据一致性（如使用乐观锁字段 `version` 或 `updated_at`）。

### 步骤 4：输出正式 API 文档

在实现或设计完成后，输出一份结构化的 REST API 文档，供前后端对齐与外部使用。

#### API 文档模板

生成文档时参考以下结构（可按项目调整）：

```markdown
# REST API 文档（示例）

## 1. 基础信息

- Base URL（生产环境）：https://api.example.com
- Base URL（测试环境）：https://api-test.example.com
- 版本：v1
- 认证方式：Bearer Token（JWT）
  - 请求头：Authorization: Bearer <token>

## 2. 公共约定

### 2.1 统一响应结构

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

- `code`：业务状态码，0 表示成功，非 0 表示失败；
- `message`：人类可读的提示信息；
- `data`：实际业务数据载体。

### 2.2 分页约定

- 请求参数：`page`（页码，从 1 开始）、`pageSize`（每页条数）；
- 响应字段：`page`、`pageSize`、`total`、`list`。

## 3. 错误码

| code | message | 说明 |
|------|---------|------|
| 0 | ok | 成功 |
| 1001 | invalid_param | 请求参数不合法 |
| 1002 | unauthorized | 未认证或认证失效 |
| 1003 | forbidden | 无访问权限 |
| 2001 | not_found | 资源不存在 |
| 3001 | internal_error | 服务器内部错误 |
| ... | ... | ... |

## 4. 接口列表

### 4.1 用户模块

#### 4.1.1 用户注册

- **方法**：POST  
- **路径**：/api/v1/users/register  
- **说明**：创建新用户账号。

请求体参数：

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| username | string | 是 | 用户名，唯一 |
| password | string | 是 | 密码（明文传输时需 HTTPS） |
| email | string | 否 | 邮箱 |

请求示例：

```json
{
  "username": "test_user",
  "password": "Passw0rd!",
  "email": "user@example.com"
}
```

成功响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "username": "test_user",
    "createdAt": "2025-01-01T10:00:00Z"
  }
}
```

失败响应示例：

```json
{
  "code": 1001,
  "message": "username_already_exists",
  "data": {}
}
```

#### 4.1.2 用户登录

（同样包括方法、路径、请求/响应、示例等）

### 4.2 订单模块

（对每个模块和接口按同样结构展开）
```

## 使用要点

- 当本技能与 `frontend-dev`、`database-design` 联合使用时：
  - 从前端需求中获取接口列表与字段需求；
  - 从数据库设计中确认实体与字段，必要时给出模型微调建议；
  - 在 API 文档与实现中保持命名和语义的一致性。
- 输出 API 文档时：
  - 保证每个接口都有：方法、路径、用途说明、请求参数表、请求示例、响应字段表、响应示例、错误码说明；
  - 使用统一的响应结构和错误码规范，方便前端封装与调用；
  - 如有不确定的地方，保持假设明确写在文档中，便于团队对齐。

