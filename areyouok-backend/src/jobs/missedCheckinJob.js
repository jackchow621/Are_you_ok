const dayjs = require('dayjs')
const { query } = require('../db')
const { sendMissedCheckinMail } = require('../mail')

/**
 * 扫描连续两天未签到的用户并发送提醒邮件。
 *
 * 规则（按 Asia/Shanghai 自然日）：
 * - 查找最近签到日期 last_checkin_date
 * - 若当前日期与 last_checkin_date 的差值 >= 2 天
 * - 且今天还没有发送过 type = 'missed_checkin_2days' 的通知
 * - 则发送邮件，并插入 notification 记录
 *
 * 具体的执行时间由 .env 中的 CRON_MISSED_CHECKIN 控制，
 * app.js 中使用 node-cron 按该表达式定时调用本函数。
 */
async function runMissedCheckinJob() {
  const today = dayjs().format('YYYY-MM-DD')

  // 查找每个用户最近一次签到日期
  const users = await query(
    `
    SELECT u.id,
           u.nickname,
           u.email,
           MAX(c.checkin_date) AS last_checkin_date
    FROM user u
    LEFT JOIN checkin c ON c.user_id = u.id
    GROUP BY u.id, u.nickname, u.email
    `
  )

  for (const user of users) {
    const { id: userId, nickname, email, last_checkin_date } = user

    // 从未签到过的用户暂时跳过（可根据业务改为马上提醒）
    if (!last_checkin_date) continue

    const diffDays = dayjs(today).diff(dayjs(last_checkin_date), 'day')
    if (diffDays < 2) continue

    // 检查今天是否已经为该用户发送过相同类型通知
    const existingNotifications = await query(
      `
      SELECT id FROM notification
      WHERE user_id = ?
        AND type = 'missed_checkin_2days'
        AND DATE(created_at) = ?
      `,
      [userId, today]
    )
    if (existingNotifications.length > 0) {
      continue
    }

    // 发送邮件
    try {
      await sendMissedCheckinMail(email, nickname)

      // 记录通知
      await query(
        `
        INSERT INTO notification
          (user_id, type, status, subject, content, created_at, sent_at)
        VALUES
          (?, 'missed_checkin_2days', 1,
           '我连续2天都不好，快给我打个电话吧!',
           NULL,
           NOW(),
           NOW())
        `,
        [userId]
      )
    } catch (err) {
      console.error('sendMissedCheckinMail error', err)
      await query(
        `
        INSERT INTO notification
          (user_id, type, status, subject, content, error_message, created_at)
        VALUES
          (?, 'missed_checkin_2days', 2,
           '我连续2天都不好，快给我打个电话吧!',
           NULL,
           ?,
           NOW())
        `,
        [userId, String(err.message || err)]
      )
    }
  }
}

module.exports = {
  runMissedCheckinJob,
}

