const mongoose = require('mongoose');

const CoMarksSchema = new mongoose.Schema({
  co1: { type: Number, default: 0 },
  co2: { type: Number, default: 0 },
  co3: { type: Number, default: 0 },
  co4: { type: Number, default: 0 },
  co5: { type: Number, default: 0 }
}, { _id: false });

const SubjectResultSchema = new mongoose.Schema({
  slNo: { type: Number, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  credits: { type: Number, required: true },
  internalMarks: { type: Number, required: true },
  seeMarks: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  maxMarks: { type: Number, default: 100 },
  percentage: { type: Number, required: true },
  grade: { type: String, required: true },
  gradePoint: { type: Number, required: true },
  resultStatus: { type: String, enum: ['PASS', 'FAIL'], default: 'PASS' },
  coMarks: { type: CoMarksSchema, default: () => ({}) },
  coAttainmentPercentage: { type: Number, default: 0 }
}, { _id: false });

const VersionHistorySchema = new mongoose.Schema({
  version: { type: Number, required: true },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: String, default: 'Admin' },
  previousHash: { type: String },
  newHash: { type: String },
  reason: { type: String, required: true },
  snapshot: { type: Object }
}, { _id: false });

const ResultSchema = new mongoose.Schema({
  resultId: { type: String, required: true, unique: true },
  usn: { type: String, required: true, uppercase: true },
  studentName: { type: String, required: true },
  program: { type: String, required: true, default: 'B.Tech' },
  branch: { type: String, required: true, default: 'Computer Science and Business Systems' },
  semester: { type: Number, required: true },
  academicYear: { type: String, required: true, default: '2025-26' },
  examination: { type: String, required: true, default: 'SEE July 2026' },
  collegeName: { type: String, default: 'GM UNIVERSITY, Davangere' },
  dateOfResult: { type: String, required: true },
  
  subjects: [SubjectResultSchema],

  totalCredits: { type: Number, required: true },
  coreCredits: { type: Number, default: 0 },
  cumulativeCredits: { type: Number, default: 0 },
  totalWeightedGradePoints: { type: Number, required: true },
  SGPA: { type: Number, required: true },
  CGPA: { type: Number, required: true },
  overallPercentage: { type: Number, required: true },
  overallResultStatus: { type: String, enum: ['PASS', 'FAIL'], default: 'PASS' },

  coSummary: {
    co1Avg: { type: Number, default: 0 },
    co2Avg: { type: Number, default: 0 },
    co3Avg: { type: Number, default: 0 },
    co4Avg: { type: Number, default: 0 },
    co5Avg: { type: Number, default: 0 },
    overallAttainment: { type: Number, default: 0 }
  },

  resultHash: { type: String, required: true },
  blockchainTransactionHash: { type: String, default: '' },
  blockchainBlockNumber: { type: Number, default: 0 },
  issuerWalletAddress: { type: String, default: '' },
  blockchainTimestamp: { type: Date },
  
  status: { type: String, enum: ['ACTIVE', 'REVOKED', 'MODIFIED'], default: 'ACTIVE' },
  revocationReason: { type: String, default: '' },
  
  version: { type: Number, default: 1 },
  history: [VersionHistorySchema],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', ResultSchema);
