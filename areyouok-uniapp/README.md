# are you OK?

每日签到小程序，让关心你的人知道你很好。

## 技术栈

- uni-app (Vue 3 + Vite)
- 支持微信小程序、H5

## 功能

1. 用户输入姓名和联系人邮箱
2. 点击「I'm OK」大按钮完成每日签到
3. 签到信息会发送至后端，连续 2 天未签到时将向联系人邮箱发送提醒

## 开发

```bash
# 安装依赖
npm install

# H5 开发
npm run dev:h5

# 微信小程序开发
npm run dev:mp-weixin
```

## 配置

- 后端 API 地址：`src/utils/config.js` 中的 `baseUrl`
- 开发环境默认：`http://localhost:3000`
- 生产环境需替换为实际 API 地址

## 接口需求

详见 `document/接口需求文档.md`。
