const express = require('express');
const cors = require('cors');
const config = require('./config');
const db = require('./db');
const redis = require('./redis');
const { ensureDemoUsers } = require('./seed');
const { warmupAll } = require('./services/seckill');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const seckillRoutes = require('./routes/seckill');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ code: 0, data: { ok: true } });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/seckill', seckillRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ code: 500, message: '服务器错误' });
});

async function waitMysql(retries = 20) {
  for (let i = 1; i <= retries; i++) {
    try {
      await db.query('SELECT 1');
      return;
    } catch (err) {
      console.log(`[mysql] 等待就绪 (${i}/${retries}) ${err.message}`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('MySQL 连接失败');
}

async function main() {
  await waitMysql();
  await redis.ping();
  await ensureDemoUsers();
  const n = await warmupAll();
  console.log(`[warmup] 已预热 ${n} 个进行中/未开始商品的 Redis 库存`);
  app.listen(config.port, () => {
    console.log(`API 已启动 http://127.0.0.1:${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
