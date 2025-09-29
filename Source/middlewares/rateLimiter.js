const redisClient = require('../config/redis');
require('dotenv').config();

const WINDOW_SECONDS = parseInt(process.env.RATE_LIMIT_WINDOW_SECONDS || '1', 10);
const MAX = parseInt(process.env.RATE_LIMIT_MAX || '5', 10);

async function incomingRateLimiter(req, res, next) {
  try {
    const token = req.headers['cl-x-token'];
    if (!token) return res.status(401).json({ success: false, message: 'CL-X-TOKEN header required' });

    const windowKey = `rl:${token}:${Math.floor(Date.now() / (WINDOW_SECONDS * 1000))}`;

    const current = await redisClient.incr(windowKey);
    if (current === 1) {
      await redisClient.expire(windowKey, WINDOW_SECONDS);
    }

    if (current > MAX) {
      return res.status(429).json({ success: false, message: 'Too many requests' });
    }

    next();
  } catch (err) {
    console.error('Rate limiter error', err);
    next(); // fail open
  }
}

module.exports = incomingRateLimiter;
