const redis = require('../redis');
const db = require('../db');

/** Redis 库存 key / 已购集合 */
function stockKey(productId) {
  return `seckill:stock:${productId}`;
}
function boughtKey(productId) {
  return `seckill:bought:${productId}`;
}

/**
 * Lua：原子判断「是否已买」+「库存是否够」并预扣
 * 返回：1 成功 / 0 售罄 / -1 已购买
 */
const SECKILL_LUA = `
if redis.call('sismember', KEYS[2], ARGV[1]) == 1 then
  return -1
end
local stock = tonumber(redis.call('get', KEYS[1]) or '0')
if stock <= 0 then
  return 0
end
redis.call('decr', KEYS[1])
redis.call('sadd', KEYS[2], ARGV[1])
return 1
`;

/**
 * 把 MySQL 库存刷进 Redis（启动时 / 后台改库存后调用）
 */
async function warmupProduct(product) {
  await redis.set(stockKey(product.id), String(product.stock));
}

async function warmupAll() {
  const [rows] = await db.query(
    'SELECT id, stock FROM products WHERE end_time > NOW()'
  );
  for (const p of rows) {
    await warmupProduct(p);
  }
  return rows.length;
}

function productStatus(startTime, endTime, now = new Date()) {
  const start = new Date(startTime.replace(' ', 'T'));
  const end = new Date(endTime.replace(' ', 'T'));
  if (now < start) return 'upcoming';
  if (now > end) return 'ended';
  return 'ongoing';
}

/**
 * 秒杀下单：
 * 1. SET NX 短锁拦截重复提交
 * 2. 校验活动时间
 * 3. Lua 预扣 Redis 库存 + 记录已购用户
 * 4. 写 MySQL 订单并扣 DB 库存；失败则回滚 Redis
 */
async function placeOrder(userId, productId) {
  const lockKey = `seckill:lock:${userId}:${productId}`;
  const locked = await redis.set(lockKey, '1', 'EX', 5, 'NX');
  if (!locked) {
    return { ok: false, message: '请勿重复提交' };
  }

  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [productId]);
    const product = rows[0];
    if (!product) {
      return { ok: false, message: '商品不存在' };
    }

    const status = productStatus(product.start_time, product.end_time);
    if (status === 'upcoming') {
      return { ok: false, message: '活动尚未开始' };
    }
    if (status === 'ended') {
      return { ok: false, message: '活动已结束' };
    }

    // 未预热时先把 DB 库存写入 Redis，避免误判售罄
    if (!(await redis.exists(stockKey(productId)))) {
      await warmupProduct(product);
    }

    const luaResult = await redis.eval(
      SECKILL_LUA,
      2,
      stockKey(productId),
      boughtKey(productId),
      String(userId)
    );

    if (luaResult === -1) {
      return { ok: false, message: '每人限购 1 件' };
    }
    if (luaResult === 0) {
      return { ok: false, message: '已售罄' };
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.query(
        'INSERT INTO orders (user_id, product_id, price, status) VALUES (?, ?, ?, ?)',
        [userId, productId, product.seckill_price, 'paid']
      );
      await conn.query('UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0', [
        productId,
      ]);
      await conn.commit();
      return { ok: true, orderId: result.insertId, message: '抢购成功' };
    } catch (err) {
      await conn.rollback();
      // DB 失败（含唯一索引冲突）回滚 Redis 预扣
      await redis.incr(stockKey(productId));
      await redis.srem(boughtKey(productId), String(userId));
      if (err && err.code === 'ER_DUP_ENTRY') {
        return { ok: false, message: '每人限购 1 件' };
      }
      console.error('[seckill db]', err);
      return { ok: false, message: '下单失败，请稍后重试' };
    } finally {
      conn.release();
    }
  } finally {
    await redis.del(lockKey);
  }
}

module.exports = {
  stockKey,
  boughtKey,
  warmupProduct,
  warmupAll,
  productStatus,
  placeOrder,
};
