const bcrypt = require('bcryptjs');
const { processSubjectMarks, calculateResultSummary } = require('../utils/gradeCalculator');
const { generateResultHash } = require('./hashService');
const { registerResultOnChain } = require('./blockchainService');
const { RAW_STUDENTS, generateStudentMarks } = require('../data/studentsData');

// In-Memory Data Store for offline/demo operation without MongoDB daemon
const memoryUsers = [];
const memoryStudents = [];
const memoryResults = [];
const memoryBlockchainRecords = [];
const memoryAuditLogs = [];

let isMemoryInitialized = false;

async function initMemoryStore() {
  if (isMemoryInitialized) return;
  isMemoryInitialized = true;

  console.log(" Initializing In-Memory GM University Engine with 24 Students...");

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const studentPasswordHash = await bcrypt.hash('student123', 10);

  // 1. Admin User
  memoryUsers.push({
    _id: 'user_admin',
    username: 'admin',
    password: adminPasswordHash,
    role: 'ADMIN',
    name: 'Dr. K. S. Murthy (Controller of Examinations)',
    email: 'coe@gmu.ac.in',
    walletAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
  });

  // 2. Seed all students, user logins, marks, and blockchain records
  for (let idx = 0; idx < RAW_STUDENTS.length; idx++) {
    const s = RAW_STUDENTS[idx];
    const cleanUsn = s.usn.toUpperCase().trim();
    const email = `${cleanUsn.toLowerCase()}@student.gmu.ac.in`;

    // Student User Login
    memoryUsers.push({
      _id: `user_${cleanUsn}`,
      username: cleanUsn,
      password: studentPasswordHash,
      role: 'STUDENT',
      name: s.name,
      usn: cleanUsn,
      email
    });

    // Student Profile
    memoryStudents.push({
      usn: cleanUsn,
      name: s.name,
      program: 'B.Tech',
      branch: 'Computer Science and Business Systems',
      academicYear: '2025-26',
      currentSemester: 4,
      email,
      phone: s.phone || `+91 98450 ${11000 + idx}`,
      dateOfBirth: '2004-05-14',
      collegeName: 'GM UNIVERSITY',
      location: 'Davangere, Karnataka'
    });

    // Student Marksheet & Result
    const rawMarks = generateStudentMarks(s, idx);
    const processedSubjects = rawMarks.map((sub, sIdx) => processSubjectMarks(sub, sIdx + 1));
    const summary = calculateResultSummary(processedSubjects, s.baseGpa);

    const resultId = `GMU-202526-SEM4-${cleanUsn}`;
    const resultObj = {
      resultId,
      usn: cleanUsn,
      studentName: s.name,
      program: 'B.Tech',
      branch: 'Computer Science and Business Systems',
      semester: 4,
      academicYear: '2025-26',
      examination: 'SEE July 2026',
      collegeName: 'GM UNIVERSITY, Davangere',
      dateOfResult: '2026-07-28',
      subjects: processedSubjects,
      ...summary
    };

    const { hash } = generateResultHash(resultObj);
    const blockchainReceipt = await registerResultOnChain(resultId, cleanUsn, 4, '2025-26', hash);

    const finalResultRecord = {
      ...resultObj,
      resultHash: hash,
      blockchainTransactionHash: blockchainReceipt.transactionHash,
      blockchainBlockNumber: blockchainReceipt.blockNumber,
      issuerWalletAddress: blockchainReceipt.issuerAddress,
      blockchainTimestamp: new Date(),
      status: 'ACTIVE',
      version: 1,
      createdAt: new Date()
    };

    memoryResults.push(finalResultRecord);

    memoryBlockchainRecords.push({
      resultId,
      usn: cleanUsn,
      semester: 4,
      academicYear: '2025-26',
      resultHash: hash,
      transactionHash: blockchainReceipt.transactionHash,
      blockNumber: blockchainReceipt.blockNumber,
      issuerAddress: blockchainReceipt.issuerAddress,
      network: blockchainReceipt.network || 'Hardhat Local (Chain 1337)',
      status: 'ACTIVE',
      timestamp: new Date()
    });

    memoryAuditLogs.push({
      _id: `audit_${cleanUsn}`,
      action: 'RESULT_CREATION',
      user: 'admin',
      role: 'ADMIN',
      details: `Registered result ${resultId} for ${s.name} on blockchain`,
      resultId,
      transactionHash: blockchainReceipt.transactionHash,
      status: 'SUCCESS',
      timestamp: new Date()
    });
  }

  console.log(` In-Memory Store Seeded Successfully with ${RAW_STUDENTS.length} Students & Verified Results!`);
}

initMemoryStore().catch(console.error);

module.exports = {
  memoryUsers,
  memoryStudents,
  memoryResults,
  memoryBlockchainRecords,
  memoryAuditLogs,
  initMemoryStore
};
