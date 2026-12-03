const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
const Result = require('../models/Result');
const BlockchainRecord = require('../models/BlockchainRecord');
const AuditLog = require('../models/AuditLog');
const { processSubjectMarks, calculateResultSummary } = require('../utils/gradeCalculator');
const { generateResultHash } = require('../services/hashService');
const { registerResultOnChain } = require('../services/blockchainService');
const { RAW_STUDENTS, generateStudentMarks } = require('../data/studentsData');

async function seedDemoDataIfNeeded() {
  console.log("Checking and seeding GM University Students & Blockchain Results in MongoDB...");

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const studentPasswordHash = await bcrypt.hash('student123', 10);

  // 1. Ensure Admin User exists
  const existingAdmin = await User.findOne({ username: 'admin' });
  if (!existingAdmin) {
    await User.create({
      username: 'admin',
      password: adminPasswordHash,
      role: 'ADMIN',
      name: 'Dr. K. S. Murthy (Controller of Examinations)',
      email: 'coe@gmu.ac.in',
      walletAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'
    });
  }

  // Clean up any old demo students not in RAW_STUDENTS
  const validUsns = RAW_STUDENTS.map(s => s.usn.toUpperCase().trim());
  await Student.deleteMany({ usn: { $nin: validUsns } });
  await Result.deleteMany({ usn: { $nin: validUsns } });
  await User.deleteMany({ role: 'STUDENT', usn: { $nin: validUsns } });
  await BlockchainRecord.deleteMany({ usn: { $nin: validUsns } });

  // 2. Iterate through all students in RAW_STUDENTS
  for (let idx = 0; idx < RAW_STUDENTS.length; idx++) {
    const s = RAW_STUDENTS[idx];
    const cleanUsn = s.usn.toUpperCase().trim();
    const email = `${cleanUsn.toLowerCase()}@student.gmu.ac.in`;

    // Ensure User account exists
    const existingUser = await User.findOne({ username: cleanUsn });
    if (!existingUser) {
      await User.create({
        username: cleanUsn,
        password: studentPasswordHash,
        role: 'STUDENT',
        name: s.name,
        usn: cleanUsn,
        email
      });
    }

    // Ensure Student record exists
    const existingStudent = await Student.findOne({ usn: cleanUsn });
    if (!existingStudent) {
      await Student.create({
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
    }

    // Ensure Result record exists
    const resultId = `GMU-202526-SEM4-${cleanUsn}`;
    const existingResult = await Result.findOne({ resultId });

    if (!existingResult) {
      const rawMarks = generateStudentMarks(s, idx);
      const processedSubjects = rawMarks.map((sub, sIdx) => processSubjectMarks(sub, sIdx + 1));
      const summary = calculateResultSummary(processedSubjects, s.baseGpa);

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

      await Result.create({
        ...resultObj,
        resultHash: hash,
        blockchainTransactionHash: blockchainReceipt.transactionHash,
        blockchainBlockNumber: blockchainReceipt.blockNumber,
        issuerWalletAddress: blockchainReceipt.issuerAddress,
        blockchainTimestamp: new Date(),
        status: 'ACTIVE',
        version: 1
      });

      await BlockchainRecord.create({
        resultId,
        usn: cleanUsn,
        semester: 4,
        academicYear: '2025-26',
        resultHash: hash,
        transactionHash: blockchainReceipt.transactionHash,
        blockNumber: blockchainReceipt.blockNumber,
        issuerAddress: blockchainReceipt.issuerAddress,
        network: blockchainReceipt.network || 'Hardhat Local (Chain 1337)'
      });

      await AuditLog.create({
        action: 'RESULT_CREATION',
        user: 'admin',
        details: `Initial seeded registration for ${resultId} (${s.name})`,
        usn: cleanUsn,
        resultId,
        transactionHash: blockchainReceipt.transactionHash,
        status: 'SUCCESS'
      });
    }
  }

  console.log(` MongoDB Seeded Successfully with All ${RAW_STUDENTS.length} Students & Verified Results!`);
}

module.exports = { seedDemoDataIfNeeded };
