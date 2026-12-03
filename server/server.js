const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const os = require('os');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// Database Connection with short timeout fallback
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gmu_result_verification';

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 3000 // Fast fail to fallback if mongodb is not running
})
  .then(async () => {
    console.log(' Connected to local MongoDB at:', MONGODB_URI);
    try {
      const seedModule = require('./scripts/seedData');
      await seedModule.seedDemoDataIfNeeded();
    } catch (err) {
      console.warn("Auto-seed notice:", err.message);
    }
  })
  .catch(async (err) => {
    console.warn(' Local MongoDB daemon not active. Initializing in-memory demo data engine.');
    try {
      const seedModule = require('./scripts/seedData');
      // seedDemoDataIfNeeded in memory
    } catch (e) {}
  });

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/results', require('./routes/results'));
app.use('/api/verify', require('./routes/verify'));
app.use('/api/blockchain', require('./routes/blockchain'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/audit', require('./routes/audit'));

// Network Info endpoint to assist QR code mobile scanning on local Wi-Fi / LAN
app.get('/api/network-info', (req, res) => {
  const interfaces = os.networkInterfaces();
  let localIp = '127.0.0.1';

  // Prioritize Wi-Fi and Ethernet over virtual or pseudo interfaces
  const preferredNames = Object.keys(interfaces).sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    if (aLower.includes('wi-fi') || aLower.includes('wlan') || aLower.includes('ethernet')) return -1;
    if (bLower.includes('wi-fi') || bLower.includes('wlan') || bLower.includes('ethernet')) return 1;
    return 0;
  });

  outerLoop:
  for (const name of preferredNames) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        localIp = iface.address;
        break outerLoop;
      }
    }
  }

  const customHost = process.env.PUBLIC_URL || process.env.HOST_URL || null;
  const clientBaseUrl = customHost || `http://${localIp}:5173`;

  res.json({
    localIp,
    clientPort: 5173,
    serverPort: PORT,
    clientBaseUrl,
    verifyUrl: `${clientBaseUrl}/verify`,
    isOverridden: !!customHost
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'GM University Blockchain Examination Result Verification Portal',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log('====================================================');
  console.log(` GM UNIVERSITY RESULT VERIFICATION SERVER RUNNING`);
  console.log(` PORT: http://localhost:${PORT}`);
  console.log('====================================================');
});
