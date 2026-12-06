const mysql = require('mysql2/promise');
const config = require('./config');

const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  timezone: '+08:00',
  dateStrings: true, // 避免 Node 把 DATETIME 转成带时区的 Date
});

module.exports = pool;
