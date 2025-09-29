const mongoose = require('mongoose');
const { Schema } = mongoose;

const accountSchema = new Schema(
  {
    account_id: { type: String, unique: true, required: true },
    account_name: { type: String, required: true },
    app_secret_token: { type: String, required: true, unique: true },
    website: { type: String },
    created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updated_by: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

// Index frequently searched fields
accountSchema.index({ account_id: 1 });
accountSchema.index({ app_secret_token: 1 });

module.exports = mongoose.model('Account', accountSchema);
