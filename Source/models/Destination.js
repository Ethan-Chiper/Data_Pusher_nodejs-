const mongoose = require('mongoose');
const { Schema } = mongoose;

const destinationSchema = new Schema(
  {
    account_id: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
    url: { type: String, required: true },
    method: { type: String, enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], default: 'POST', required: true },
    headers: { type: Map, of: String, required: true },
    created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updated_by: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

destinationSchema.index({ account_id: 1 });

module.exports = mongoose.model('Destination', destinationSchema);
