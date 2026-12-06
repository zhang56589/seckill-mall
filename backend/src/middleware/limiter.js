const redis = require('../redis');

/**
 * 秒杀限流：同一用户每秒最多 5 次（Redis INCR + EXPIRE）
 */
function seckillLimiter(req, res, next) {
  const uid = req.user?.id || req.ip;
  const key = `seckill:rl:${uid}`;
  redis
    .multi()
    .incr(key)
    .expire(key, 1, 'NX')
    .exec()
    .then((results) => {
      const count = results[0][1];
      if (count > 5) {
        return res.status(429).json({ code: 429, message: '请求过于频繁，请稍后再试' });
      }
      next();
    })
    .catch((err) => {
      console.error('[limiter]', err);
      next(); // 限流失败时不阻断下单，避免 Redis 抖动把活动打挂
    });
}

module.exports = { seckillLimiter };
