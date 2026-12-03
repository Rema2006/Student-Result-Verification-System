const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  usn: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  program: { type: String, required: true, default: 'B.Tech' },
  branch: { type: String, required: true, default: 'Computer Science and Business Systems' },
  academicYear: { type: String, required: true, default: '2025-26' },
  currentSemester: { type: Number, required: true, default: 4 },
  email: { type: String },
  phone: { type: String },
  dateOfBirth: { type: String },
  collegeName: { type: String, default: 'GM UNIVERSITY' },
  location: { type: String, default: 'Davangere, Karnataka' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', StudentSchema);
