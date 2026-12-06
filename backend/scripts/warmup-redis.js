/**
 * Redis 库存预热脚本
 * 从 MySQL 读取未结束商品的库存，写入 seckill:stock:{id}
 *
 * 用法（在 backend 目录）：
 *   node scripts/warmup-redis.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const db = require('../src/db');
const redis = require('../src/redis');
const { warmupAll, stockKey } = require('../src/services/seckill');

async function main() {
  const n = await warmupAll();
  const [rows] = await db.query('SELECT id, name, stock FROM products');
  console.log(`预热完成，写入 ${n} 个未结束且有库存的商品。当前 Redis：`);
  for (const p of rows) {
    const v = await redis.get(stockKey(p.id));
    console.log(`  #${p.id} ${p.name}  db=${p.stock}  redis=${v ?? '(无)'}`);
  }
  await redis.quit();
  await db.end();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await redis.quit();
    await db.end();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
