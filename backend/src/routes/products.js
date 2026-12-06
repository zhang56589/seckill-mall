const express = require('express');
const db = require('../db');
const redis = require('../redis');
const { productStatus, stockKey } = require('../services/seckill');

const router = express.Router();

/** 秒杀商品列表（公开） */
router.get('/', async (_req, res) => {
  const [rows] = await db.query(
    'SELECT id, name, cover, original_price, seckill_price, stock, start_time, end_time FROM products ORDER BY start_time ASC'
  );
  const list = [];
  for (const p of rows) {
    const cached = await redis.get(stockKey(p.id));
    list.push({
      ...p,
      original_price: Number(p.original_price),
      seckill_price: Number(p.seckill_price),
      stock: cached != null ? Number(cached) : p.stock,
      status: productStatus(p.start_time, p.end_time),
    });
  }
  res.json({ code: 0, data: list });
});

router.get('/:id', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
  const p = rows[0];
  if (!p) return res.status(404).json({ code: 404, message: '商品不存在' });
  const cached = await redis.get(stockKey(p.id));
  res.json({
    code: 0,
    data: {
      ...p,
      original_price: Number(p.original_price),
      seckill_price: Number(p.seckill_price),
      stock: cached != null ? Number(cached) : p.stock,
      status: productStatus(p.start_time, p.end_time),
    },
  });
});

module.exports = router;
