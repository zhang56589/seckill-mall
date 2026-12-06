const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const config = require('../config');
const { auth } = require('../middleware/auth');

const router = express.Router();

function sign(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  if (username.length < 3 || password.length < 6) {
    return res.status(400).json({ code: 400, message: '用户名至少 3 位，密码至少 6 位' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hash, 'user']
    );
    const user = { id: result.insertId, username, role: 'user' };
    res.json({ code: 0, data: { token: sign(user), user } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ code: 400, message: '用户名已存在' });
    }
    console.error(err);
    res.status(500).json({ code: 500, message: '注册失败' });
  }
});

router.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ code: 400, message: '用户名或密码错误' });
  }
  const payload = { id: user.id, username: user.username, role: user.role };
  res.json({ code: 0, data: { token: sign(payload), user: payload } });
});

router.get('/me', auth, (req, res) => {
  res.json({ code: 0, data: req.user });
});

module.exports = router;
