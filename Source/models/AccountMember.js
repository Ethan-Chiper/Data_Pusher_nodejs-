const mongoose = require('mongoose');
const { Schema } = mongoose;

const accountMemberSchema = new Schema(
  {
    account_id: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role_id: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updated_by: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

accountMemberSchema.index({ account_id: 1, user_id: 1 }, { unique: true });

module.exports = mongoose.model('AccountMember', accountMemberSchema);
