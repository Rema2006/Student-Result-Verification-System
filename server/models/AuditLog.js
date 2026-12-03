const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  action: { type: String, required: true }, // LOGIN, CREATE_RESULT, MODIFY_RESULT, BLOCKCHAIN_TX, REVOKE_RESULT, QR_VERIFICATION
  user: { type: String, required: true },
  role: { type: String, default: 'ADMIN' },
  details: { type: String, required: true },
  usn: { type: String, default: null },
  resultId: { type: String, default: null },
  transactionHash: { type: String, default: null },
  ipAddress: { type: String, default: '127.0.0.1' },
  status: { type: String, enum: ['SUCCESS', 'FAILED', 'WARNING', 'REVOKED'], default: 'SUCCESS' },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
