const mongoose = require('mongoose');

const BlockchainRecordSchema = new mongoose.Schema({
  resultId: { type: String, required: true, unique: true },
  usn: { type: String, required: true },
  semester: { type: Number, required: true },
  academicYear: { type: String, required: true },
  resultHash: { type: String, required: true },
  transactionHash: { type: String, required: true },
  blockNumber: { type: Number, default: 1 },
  issuerAddress: { type: String, required: true },
  network: { type: String, default: 'Local Hardhat (1337)' },
  status: { type: String, enum: ['ACTIVE', 'REVOKED'], default: 'ACTIVE' },
  revocationReason: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BlockchainRecord', BlockchainRecordSchema);
