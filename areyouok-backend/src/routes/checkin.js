const express = require('express')
const dayjs = require('dayjs')
const { query } = require('../db')
const { sendMissedCheckinMail } = require('../mail')

const router = express.Router()

// 简单邮箱校验
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

router.post('/', async (req, res) => {
  const { nickname, email } = req.body || {}

  if (!nickname || !email || !isValidEmail(email)) {
    return res.status(400).json({
      code: 1001,
      message: 'invalid_param',
    })
  }

  const now = dayjs()
  const today = now.format('YYYY-MM-DD')

  try {
    // 1. 查找或创建用户（以 email 作为唯一标识）
    let users = await query('SELECT * FROM user WHERE email = ?', [email])
    let userId

    if (users.length === 0) {
      const result = await query(
        'INSERT INTO user (nickname, email, timezone, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
        [nickname, email, 'Asia/Shanghai']
      )
      userId = result.insertId
    } else {
      const user = users[0]
      userId = user.id
      if (nickname && nickname !== user.nickname) {
        await query(
          'UPDATE user SET nickname = ?, updated_at = NOW() WHERE id = ?',
          [nickname, userId]
        )
      }
    }

    // 2. 检查今天是否已经签到
    const existing = await query(
      'SELECT id FROM checkin WHERE user_id = ? AND checkin_date = ?',
      [userId, today]
    )
    if (existing.length > 0) {
      // 当天已签到：仍然尝试发送一封提醒邮件
      try {
        await sendMissedCheckinMail(email, nickname)
      } catch (mailErr) {
        console.error('sendMissedCheckinMail (already_checked_in) error', mailErr)
      }

      return res.status(200).json({
        code: 2001,
        message: 'already_checked_in',
        data: { checkinDate: today },
      })
    }

    // 3. 插入签到记录
    await query(
      'INSERT INTO checkin (user_id, checkin_date, created_at) VALUES (?, ?, NOW())',
      [userId, today]
    )

    // 4. 发送提醒邮件（不影响签到成功响应）
    try {
      await sendMissedCheckinMail(email, nickname)
    } catch (mailErr) {
      console.error('sendMissedCheckinMail (new_checkin) error', mailErr)
    }

    return res.status(200).json({
      code: 0,
      message: 'ok',
      data: { checkinDate: today },
    })
  } catch (err) {
    console.error('checkin error', err)
    return res.status(500).json({
      code: 3001,
      message: 'internal_error',
    })
  }
})

module.exports = router

