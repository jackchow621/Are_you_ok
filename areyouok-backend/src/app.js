const express = require('express')
const cron = require('node-cron')
const config = require('./config')
const checkinRouter = require('./routes/checkin')
const { runMissedCheckinJob } = require('./jobs/missedCheckinJob')

const app = express()

app.use(express.json())

// 简单 CORS（方便前端本地联调，可按需收紧）
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept'
  )
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200)
  }
  next()
})

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/checkin', checkinRouter)

// 定时任务：根据配置的 cron 表达式运行，默认每天凌晨 2 点，时区 Asia/Shanghai
cron.schedule(
  config.missedCheckinCron,
  () => {
    console.log(
      `[cron] runMissedCheckinJob start (cron: ${config.missedCheckinCron})`
    )
    runMissedCheckinJob()
      .then(() => console.log('[cron] runMissedCheckinJob done'))
      .catch((err) => console.error('[cron] runMissedCheckinJob error', err))
  },
  {
    timezone: config.timezone || 'Asia/Shanghai',
  }
)

function start() {
  app.listen(config.port, () => {
    console.log(`areyouok-backend listening on port ${config.port}`)
  })
}

module.exports = {
  app,
  start,
}

