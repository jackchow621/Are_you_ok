const mysql = require('mysql2/promise')
const config = require('./config')

let pool

async function getPool() {
  if (!pool) {
    pool = mysql.createPool(config.dbUrl)
  }
  return pool
}

async function query(sql, params) {
  const p = await getPool()
  const [rows] = await p.execute(sql, params)
  return rows
}

module.exports = {
  getPool,
  query,
}

