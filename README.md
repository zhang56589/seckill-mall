# 秒杀商城

Vue3 + Vite + TypeScript + Element Plus 前端，Node.js Express + MySQL + Redis 后端。

核心路径：Redis Lua 预扣库存 → 写 MySQL 订单；失败回滚 Redis。同一用户同一商品限购 1 件。请求限流 + 短锁防重复提交。

## 目录结构

```
seckill-mall/
├── docker-compose.yml          # MySQL + Redis
├── sql/init.sql                # 建表 + 演示商品
├── README.md
├── backend/
│   ├── .env / .env.example
│   ├── package.json
│   ├── scripts/warmup-redis.js # 手动预热 Redis 库存
│   └── src/
│       ├── index.js
│       ├── config.js
│       ├── db.js
│       ├── redis.js
│       ├── seed.js             # 演示账号
│       ├── middleware/auth.js
│       ├── middleware/limiter.js
│       ├── services/seckill.js # Lua 预扣 + 下单
│       └── routes/
│           ├── auth.js
│           ├── products.js
│           ├── seckill.js
│           ├── orders.js
│           └── admin.js
└── frontend/
    ├── package.json
    ├── vite.config.ts          # /api 代理到 :3000
    └── src/
        ├── main.ts
        ├── App.vue
        ├── api/
        ├── router/
        └── views/              # 登录、列表、订单、后台
```

## 启动步骤

需要本机已安装：Docker Desktop、Node.js 18+。

### 1. 启动 MySQL 和 Redis

在 `seckill-mall` 目录：

```bash
docker compose up -d
```

等 MySQL 健康（大约十几秒）。`sql/init.sql` 会在数据卷**首次创建**时自动执行。

若之前起过同名容器导致库是空的，可删卷重建（会清空数据）：

```bash
docker compose down -v
docker compose up -d
```

### 2. 启动后端

```bash
cd backend
npm install
npm run dev
```

看到 `API 已启动 http://127.0.0.1:3000` 即成功。启动时会：

- 写入演示账号 `admin` / `demo`（密码都是 `123456`）
- 把未结束商品的库存预热进 Redis

手动再预热一次：

```bash
npm run warmup
```

### 3. 启动前端

另开终端：

```bash
cd frontend
npm install
npm run dev
```

浏览器打开 http://127.0.0.1:5173

### 4. 怎么验证秒杀跑通

1. 用 `demo / 123456` 登录。
2. 列表里「无线降噪耳机」默认是**进行中**，点立即抢购。
3. 应跳到订单页，库存减 1；再抢同一商品会提示「每人限购 1 件」。
4. 「机械键盘」默认 **5 分钟后开始**，按钮不可点。可用 `admin / 123456` 进后台改开始时间为当前之前。
5. 连点抢购：1 秒超过 5 次会 429；5 秒内重复提交会提示请勿重复提交。

## 秒杀要点（对照代码）

| 能力 | 实现 |
| --- | --- |
| 预扣库存防超卖 | `SECKILL_LUA`：`GET` 库存 + `DECR` + `SADD` 已购用户，单脚本原子执行 |
| 限购 1 件 | Redis Set `seckill:bought:{商品id}` + MySQL `UNIQUE(user_id, product_id)` |
| 重复提交 | `SET seckill:lock:{uid}:{pid} NX EX 5` |
| 限流 | `INCR seckill:rl:{uid}`，窗口 1 秒，超过 5 次拒绝 |
| 活动未开始 | 接口校验时间；前端按钮 disabled |

DB 写入失败会 `INCR` 回补库存并 `SREM` 已购标记。

## 默认账号

| 用户 | 密码 | 角色 |
| --- | --- | --- |
| demo | 123456 | 普通用户 |
| admin | 123456 | 后台 |

数据库：`seckill / seckill123`，root 密码 `root123`。仅本地演示用。
