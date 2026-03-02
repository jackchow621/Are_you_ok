/**
 * 应用配置
 * 开发时请根据实际后端地址修改 baseUrl
 */
export default {
  // 后端 API 基础地址
  // 开发环境：对接 areyouok-backend 文档中的本地/局域网地址
  // 生产环境：请替换为正式部署域名
  baseUrl: import.meta.env.DEV
    ? 'http://localhost:3000' // 示例开发地址，请按需替换为你的实际后端地址
    : 'https://api.example.com', // 示例生产地址
  // 请求超时时间（毫秒）
  timeout: 10000,
}
