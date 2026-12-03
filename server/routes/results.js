const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Result = require('../models/Result');
const Student = require('../models/Student');
const AuditLog = require('../models/AuditLog');
const BlockchainRecord = require('../models/BlockchainRecord');
const { processSubjectMarks, calculateResultSummary } = require('../utils/gradeCalculator');
const { generateResultHash } = require('../services/hashService');
const { registerResultOnChain, revokeResultOnChain } = require('../services/blockchainService');
const { generateResultQRCode } = require('../services/certificateService');
const { memoryStudents, memoryResults, memoryBlockchainRecords, memoryAuditLogs } = require('../services/memoryStore');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/results/students
router.get('/students', async (req, res) => {
  try {
    if (isDbConnected()) {
      const students = await Student.find().sort({ usn: 1 });
      return res.json(students);
    }
    const sorted = [...memoryStudents].sort((a, b) => a.usn.localeCompare(b.usn));
    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/results/students
router.post('/students', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { usn, name, program, branch, academicYear, currentSemester, email, phone } = req.body;
    const cleanUsn = usn.toUpperCase().trim();

    if (isDbConnected()) {
      const existing = await Student.findOne({ usn: cleanUsn });
      if (existing) return res.status(400).json({ error: `Student ${cleanUsn} exists` });
      const student = await Student.create({ usn: cleanUsn, name, program, branch, academicYear, currentSemester, email, phone });
      return res.status(201).json(student);
    }

    const studentObj = { usn: cleanUsn, name, program, branch, academicYear, currentSemester, email, phone };
    memoryStudents.push(studentObj);
    memoryStudents.sort((a, b) => a.usn.localeCompare(b.usn));
    res.status(201).json(studentObj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/results
router.get('/', async (req, res) => {
  try {
    const { usn, semester, status } = req.query;
    if (isDbConnected()) {
      const query = {};
      if (usn) query.usn = usn.toUpperCase().trim();
      if (semester) query.semester = Number(semester);
      if (status) query.status = status;
      const results = await Result.find(query).sort({ usn: 1, createdAt: -1 });
      return res.json(results);
    }

    let filtered = [...memoryResults];
    if (usn) filtered = filtered.filter(r => r.usn === usn.toUpperCase().trim());
    if (semester) filtered = filtered.filter(r => r.semester === Number(semester));
    if (status) filtered = filtered.filter(r => r.status === status);
    filtered.sort((a, b) => a.usn.localeCompare(b.usn));
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/results/:resultId
router.get('/:resultId', async (req, res) => {
  try {
    const resultId = req.params.resultId;
    let result = null;
    if (isDbConnected()) {
      result = await Result.findOne({ resultId });
    } else {
      result = memoryResults.find(r => r.resultId === resultId);
    }

    if (!result) return res.status(404).json({ error: 'Result record not found' });
    const qrData = await generateResultQRCode(result.resultId);
    res.json({ result, qrData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/results - Create & Register Result
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const {
      usn,
      studentName,
      program,
      branch,
      semester,
      academicYear,
      examination,
      dateOfResult,
      subjects,
      previousCgpa
    } = req.body;

    const cleanUsn = usn.toUpperCase().trim();
    const resultId = `GMU-${academicYear.replace('-', '')}-SEM${semester}-${cleanUsn}`;

    const processedSubjects = subjects.map((sub, index) => processSubjectMarks(sub, index + 1));
    const summary = calculateResultSummary(processedSubjects, previousCgpa || 8.5);

    const tempResultObj = {
      resultId,
      usn: cleanUsn,
      studentName,
      program: program || 'B.Tech',
      branch: branch || 'Computer Science and Business Systems',
      semester: Number(semester),
      academicYear: academicYear || '2025-26',
      examination: examination || 'SEE July 2026',
      subjects: processedSubjects,
      ...summary
    };

    const { hash: resultHash, canonicalJson } = generateResultHash(tempResultObj);

    const blockchainReceipt = await registerResultOnChain(
      resultId,
      cleanUsn,
      Number(semester),
      academicYear || '2025-26',
      resultHash
    );

    const finalResult = {
      ...tempResultObj,
      dateOfResult: dateOfResult || new Date().toISOString().split('T')[0],
      resultHash,
      blockchainTransactionHash: blockchainReceipt.transactionHash,
      blockchainBlockNumber: blockchainReceipt.blockNumber,
      issuerWalletAddress: blockchainReceipt.issuerAddress,
      blockchainTimestamp: new Date(),
      status: 'ACTIVE',
      version: 1,
      createdAt: new Date()
    };

    if (isDbConnected()) {
      await Result.create(finalResult);
      await BlockchainRecord.create({
        resultId, usn: cleanUsn, semester: Number(semester), academicYear, resultHash,
        transactionHash: blockchainReceipt.transactionHash, blockNumber: blockchainReceipt.blockNumber,
        issuerAddress: blockchainReceipt.issuerAddress, network: blockchainReceipt.network
      });
      await AuditLog.create({
        action: 'RESULT_CREATION', user: req.user.username, details: `Created result ${resultId}`, usn: cleanUsn, resultId, status: 'SUCCESS'
      });
    } else {
      memoryResults.unshift(finalResult);
      memoryBlockchainRecords.unshift({
        resultId, usn: cleanUsn, semester: Number(semester), academicYear, resultHash,
        transactionHash: blockchainReceipt.transactionHash, blockNumber: blockchainReceipt.blockNumber,
        issuerAddress: blockchainReceipt.issuerAddress, network: 'GMU Blockchain', status: 'ACTIVE', timestamp: new Date()
      });
      memoryAuditLogs.unshift({
        action: 'RESULT_CREATION', user: req.user.username, role: 'ADMIN', details: `Created result ${resultId}`, resultId, status: 'SUCCESS', timestamp: new Date()
      });
    }

    res.status(201).json({
      message: 'Result created and registered on blockchain successfully',
      result: finalResult,
      blockchainReceipt,
      canonicalJson
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/results/:resultId/tamper-test - Simulate Tampering
router.post('/:resultId/tamper-test', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { subjectCode, newSeeMarks } = req.body;
    const resultId = req.params.resultId;
    let result = isDbConnected() ? await Result.findOne({ resultId }) : memoryResults.find(r => r.resultId === resultId);

    if (!result) return res.status(404).json({ error: 'Result not found' });

    let targetCode = subjectCode || result.subjects[0]?.subjectCode;
    let targetSub = result.subjects.find(s => s.subjectCode === targetCode);

    if (targetSub) {
      targetSub.seeMarks = newSeeMarks !== undefined ? Number(newSeeMarks) : (targetSub.seeMarks + 15);
      targetSub.totalMarks = Math.min(targetSub.maxMarks, targetSub.internalMarks + targetSub.seeMarks);
      targetSub.percentage = Number(((targetSub.totalMarks / targetSub.maxMarks) * 100).toFixed(2));
      const { grade, gradePoint, status } = processSubjectMarks(targetSub, targetSub.slNo);
      targetSub.grade = grade;
      targetSub.gradePoint = gradePoint;
      targetSub.resultStatus = status;
    }

    const summary = calculateResultSummary(result.subjects);
    result.totalWeightedGradePoints = summary.totalWeightedGradePoints;
    result.SGPA = summary.SGPA;
    result.overallPercentage = summary.overallPercentage;
    result.status = 'MODIFIED';

    if (isDbConnected()) await result.save();

    const { hash: currentTamperedHash } = generateResultHash(result);

    const auditEntry = {
      action: 'RESULT_TAMPER_SIMULATION', user: req.user.username, role: 'ADMIN',
      details: `[DEMO] Simulated database mark modification for ${targetCode} on ${resultId}`,
      resultId, status: 'WARNING', timestamp: new Date()
    };

    if (isDbConnected()) await AuditLog.create(auditEntry);
    else memoryAuditLogs.unshift(auditEntry);

    res.json({
      message: 'Simulated Database Tampering Executed!',
      resultId: result.resultId,
      originalBlockchainHash: result.resultHash,
      currentDatabaseHash: currentTamperedHash,
      hashMismatchDetected: result.resultHash !== currentTamperedHash,
      tamperedSubject: targetCode
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/results/:resultId/restore-tamper
router.post('/:resultId/restore-tamper', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const resultId = req.params.resultId;
    let result = isDbConnected() ? await Result.findOne({ resultId }) : memoryResults.find(r => r.resultId === resultId);
    if (!result) return res.status(404).json({ error: 'Result not found' });

    result.subjects.forEach((sub, idx) => {
      const processed = processSubjectMarks(sub, idx + 1);
      sub.grade = processed.grade;
      sub.gradePoint = processed.gradePoint;
      sub.resultStatus = processed.resultStatus;
    });

    const summary = calculateResultSummary(result.subjects);
    result.totalWeightedGradePoints = summary.totalWeightedGradePoints;
    result.SGPA = summary.SGPA;
    result.overallPercentage = summary.overallPercentage;
    result.status = 'ACTIVE';

    const { hash: restoredHash } = generateResultHash(result);
    result.resultHash = restoredHash;

    if (isDbConnected()) await result.save();

    res.json({ message: 'Result restored to authentic state', result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/results/:resultId/revoke
router.post('/:resultId/revoke', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const resultId = req.params.resultId;

    let result = isDbConnected() ? await Result.findOne({ resultId }) : memoryResults.find(r => r.resultId === resultId);
    if (!result) return res.status(404).json({ error: 'Result not found' });

    const revokeReceipt = await revokeResultOnChain(resultId, reason || 'Revoked by University Administration');

    result.status = 'REVOKED';
    result.revocationReason = reason || 'Revoked by University Administration';

    if (isDbConnected()) {
      await result.save();
      await BlockchainRecord.updateOne({ resultId }, { $set: { status: 'REVOKED', revocationReason: reason } });
    } else {
      const bcRec = memoryBlockchainRecords.find(b => b.resultId === resultId);
      if (bcRec) bcRec.status = 'REVOKED';
    }

    const auditEntry = {
      action: 'REVOKE_RESULT', user: req.user.username, role: 'ADMIN',
      details: `Revoked result ${resultId}. Reason: ${reason || 'Admin action'}`,
      resultId, transactionHash: revokeReceipt.transactionHash, status: 'REVOKED', timestamp: new Date()
    };

    if (isDbConnected()) await AuditLog.create(auditEntry);
    else memoryAuditLogs.unshift(auditEntry);

    res.json({
      message: 'Result revoked on blockchain successfully',
      resultId, status: 'REVOKED', blockchainReceipt: revokeReceipt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
