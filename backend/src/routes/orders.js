const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT o.id, o.price, o.status, o.created_at,
            p.id AS product_id, p.name, p.cover
     FROM orders o
     JOIN products p ON p.id = o.product_id
     WHERE o.user_id = ?
     ORDER BY o.id DESC`,
    [req.user.id]
  );
  res.json({
    code: 0,
    data: rows.map((r) => ({ ...r, price: Number(r.price) })),
  });
});

module.exports = router;
