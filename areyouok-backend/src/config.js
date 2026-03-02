const dotenv = require('dotenv')

dotenv.config()

const config = {
  port: process.env.PORT || 3000,
  // 数据库连接：优先使用 DB_URL（与你提供的 mysql://... 一致）
  dbUrl:
    process.env.DB_URL ||
    'mysql://root:password@localhost:3306/areyouok',
  // 邮件配置：需要你在 .env 中填入真实值
  mail: {
    host: process.env.MAIL_HOST || 'smtp.example.com',
    port: Number(process.env.MAIL_PORT || 465),
    secure: process.env.MAIL_SECURE !== 'false', // 默认 true，465 端口
    user: process.env.MAIL_USER || 'no-reply@example.com',
    pass: process.env.MAIL_PASS || '',
    from:
      process.env.MAIL_FROM ||
      '"Are You OK" <no-reply@example.com>',
    // 邮件标题与正文模板可通过 .env 配置覆盖
    // 支持在正文中使用 {{nickname}} 占位符
    subject:
      process.env.MAIL_SUBJECT ||
      '我连续2天都不好，快给我打个电话吧!',
    textTemplate:
      process.env.MAIL_TEXT ||
      '{{nickname}} 连续两天没有点击“I am OK”按钮。\\n\\n请尽快联系我，确认我的情况。',
  },
  timezone: process.env.APP_TIMEZONE || 'Asia/Shanghai',
  // 连续两日未签到提醒任务的 cron 表达式（默认：每天凌晨 2 点）
  missedCheckinCron: process.env.CRON_MISSED_CHECKIN || '0 2 * * *',
}

module.exports = config

