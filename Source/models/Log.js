const mongoose = require('mongoose');
const { Schema } = mongoose;

const logSchema = new Schema(
  {
    event_id: { type: String, required: true },
    account_id: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
    destination_id: { type: Schema.Types.ObjectId, ref: 'Destination' },
    received_timestamp: { type: Date, default: Date.now },
    processed_timestamp: { type: Date },
    received_data: { type: Schema.Types.Mixed },
    status: { type: String, enum: ['queued', 'success', 'failed', 'pending'], default: 'pending' }
  },
  { timestamps: true }
);

logSchema.index({ account_id: 1, event_id: 1 });

module.exports = mongoose.model('Log', logSchema);
