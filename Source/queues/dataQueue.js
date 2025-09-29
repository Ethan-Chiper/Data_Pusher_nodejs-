const Queue = require('bull');
const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const forwardService = require('../services/forwardService');
const Log = require('../models/Log');
const Destination = require('../models/Destination');
const Account = require('../models/Account');

const dataQueue = new Queue('data-queue', redisUrl, {
  defaultJobOptions: { removeOnComplete: true, removeOnFail: false }
});

// Processor
dataQueue.process(async (job) => {
  const { accountId, eventId, data } = job.data;

  // fetch destinations for account
  const destinations = await Destination.find({ account_id: accountId }).lean();

  // For each destination attempt a forward and create a log
  for (const dest of destinations) {
    const logEntry = {
      event_id: eventId,
      account_id: accountId,
      destination_id: dest._id,
      received_timestamp: new Date(),
      received_data: data,
      status: 'pending'
    };

    let logDoc = await Log.create(logEntry);

    try {
      const resp = await forwardService.forwardToDestination(dest, data);

      await Log.findByIdAndUpdate(logDoc._id, {
        status: 'success',
        processed_timestamp: new Date()
      });
    } catch (err) {
      await Log.findByIdAndUpdate(logDoc._id, {
        status: 'failed',
        processed_timestamp: new Date()
      });
    }
  }

  return true;
});

dataQueue.on('failed', (job, err) => {
  console.error('Job failed', job.id, err);
});

module.exports = dataQueue;
