const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const AuditLog = require('../models/AuditLog');
const { memoryAuditLogs } = require('../services/memoryStore');

const isDbConnected = () => mongoose.connection.readyState === 1;

router.get('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
      return res.json(logs);
    }
    res.json(memoryAuditLogs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
