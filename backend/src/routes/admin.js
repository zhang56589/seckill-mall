const express = require('express');
const db = require('../db');
const { auth, adminOnly } = require('../middleware/auth');
const { warmupProduct, boughtKey } = require('../services/seckill');
const redis = require('../redis');

const router = express.Router();
router.use(auth, adminOnly);

function parseBody(body) {
  const name = String(body.name || '').trim();
  const cover = String(body.cover || '').trim();
  const original_price = Number(body.original_price);
  const seckill_price = Number(body.seckill_price);
  const stock = Number(body.stock);
  const start_time = String(body.start_time || '').trim();
  const end_time = String(body.end_time || '').trim();
  if (!name || !start_time || !end_time) {
    return { error: '名称和时间不能为空' };
  }
  if (![original_price, seckill_price, stock].every((n) => Number.isFinite(n) && n >= 0)) {
    return { error: '价格或库存不合法' };
  }
  return { name, cover, original_price, seckill_price, stock, start_time, end_time };
}

router.get('/products', async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
  res.json({
    code: 0,
    data: rows.map((p) => ({
      ...p,
      original_price: Number(p.original_price),
      seckill_price: Number(p.seckill_price),
    })),
  });
});

router.post('/products', async (req, res) => {
  const parsed = parseBody(req.body);
  if (parsed.error) return res.status(400).json({ code: 400, message: parsed.error });
  const [result] = await db.query(
    `INSERT INTO products (name, cover, original_price, seckill_price, stock, start_time, end_time)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      parsed.name,
      parsed.cover,
      parsed.original_price,
      parsed.seckill_price,
      parsed.stock,
      parsed.start_time,
      parsed.end_time,
    ]
  );
  const product = { id: result.insertId, stock: parsed.stock };
  await warmupProduct(product);
  await redis.del(boughtKey(product.id));
  res.json({ code: 0, data: { id: result.insertId } });
});

router.put('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  const parsed = parseBody(req.body);
  if (parsed.error) return res.status(400).json({ code: 400, message: parsed.error });
  await db.query(
    `UPDATE products SET name=?, cover=?, original_price=?, seckill_price=?, stock=?, start_time=?, end_time=?
     WHERE id=?`,
    [
      parsed.name,
      parsed.cover,
      parsed.original_price,
      parsed.seckill_price,
      parsed.stock,
      parsed.start_time,
      parsed.end_time,
      id,
    ]
  );
  await warmupProduct({ id, stock: parsed.stock });
  // 改库存后清空已购集合，方便演示重开活动；生产应更谨慎
  if (req.body.reset_buyers) {
    await redis.del(boughtKey(id));
  }
  res.json({ code: 0, message: '已保存，库存已同步 Redis' });
});

module.exports = router;
