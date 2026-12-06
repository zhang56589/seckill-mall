const express = require('express');
const { auth } = require('../middleware/auth');
const { seckillLimiter } = require('../middleware/limiter');
const { placeOrder } = require('../services/seckill');

const router = express.Router();

/** POST /api/seckill/:id 抢购 */
router.post('/:id', auth, seckillLimiter, async (req, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ code: 400, message: '商品 ID 无效' });
  }
  const result = await placeOrder(req.user.id, productId);
  if (!result.ok) {
    return res.status(400).json({ code: 400, message: result.message });
  }
  res.json({ code: 0, message: result.message, data: { orderId: result.orderId } });
});

module.exports = router;
