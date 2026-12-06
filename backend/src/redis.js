const Redis = require('ioredis');
const config = require('./config');

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  maxRetriesPerRequest: 3,
});

redis.on('error', (err) => {
  console.error('[redis]', err.message);
});

module.exports = redis;
