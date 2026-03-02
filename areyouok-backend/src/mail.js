const nodemailer = require('nodemailer')
const config = require('./config')

let transporter

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.secure,
      auth: {
        user: config.mail.user,
        pass: config.mail.pass,
      },
    })
  }
  return transporter
}

async function sendMissedCheckinMail(toEmail, nickname) {
  const displayName = nickname || '我'
  const subject = config.mail.subject
  // 使用模板文本，支持 {{nickname}} 占位符
  let text = config.mail.textTemplate || ''
  text = text.replace(/\{\{\s*nickname\s*\}\}/g, displayName)

  const transporter = getTransporter()
  await transporter.sendMail({
    from: config.mail.from,
    to: toEmail,
    subject,
    text,
  })
}

module.exports = {
  sendMissedCheckinMail,
}

