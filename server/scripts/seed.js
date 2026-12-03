const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const { seedDemoDataIfNeeded } = require('./seedData');

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gmu_result_verification';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log("Connected to MongoDB for seeding:", uri);
  } catch (err) {
    console.log("MongoDB daemon not active. In-memory engine handles runtime seeding.");
  }
  await seedDemoDataIfNeeded();
  process.exit(0);
}

main().catch(err => {
  console.error("Seed error:", err);
  process.exit(1);
});
