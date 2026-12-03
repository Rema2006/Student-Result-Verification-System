const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const BlockchainRecord = require('../models/BlockchainRecord');
const { getBlockchainInfo } = require('../services/blockchainService');
const { memoryBlockchainRecords } = require('../services/memoryStore');

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/blockchain/records
router.get('/records', async (req, res) => {
  try {
    if (isDbConnected()) {
      const records = await BlockchainRecord.find().sort({ timestamp: -1 });
      return res.json(records);
    }
    res.json(memoryBlockchainRecords);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/blockchain/info
router.get('/info', async (req, res) => {
  try {
    const info = getBlockchainInfo();
    const count = isDbConnected() ? await BlockchainRecord.countDocuments() : memoryBlockchainRecords.length;
    res.json({
      ...info,
      totalRegisteredResults: count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
