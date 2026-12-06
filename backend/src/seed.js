const bcrypt = require('bcryptjs');
const db = require('./db');

/** 首次启动写入演示账号：admin / demo，密码均为 123456 */
async function ensureDemoUsers() {
  const hash = await bcrypt.hash('123456', 10);
  await db.query(
    `INSERT INTO users (username, password, role)
     VALUES (?, ?, 'admin'), (?, ?, 'user')
     ON DUPLICATE KEY UPDATE username = username`,
    ['admin', hash, 'demo', hash]
  );
}

module.exports = { ensureDemoUsers };
