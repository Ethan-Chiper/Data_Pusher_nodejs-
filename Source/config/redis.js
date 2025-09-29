const { createClient } = require('redis');

const client = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
});

client.on('error', (err) => {
  console.error('❌ Redis connection error:', err.message);
});

client.on('connect', () => {
  console.log('✅ Redis connected');
});

client.connect();

module.exports = client;