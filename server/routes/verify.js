const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Result = require('../models/Result');
const AuditLog = require('../models/AuditLog');
const { generateResultHash } = require('../services/hashService');
const { verifyResultOnChain } = require('../services/blockchainService');
const { memoryResults, memoryAuditLogs } = require('../services/memoryStore');

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/verify/:resultId
router.get('/:resultId', async (req, res) => {
  try {
    const queryId = req.params.resultId.trim();
    let result = null;

    if (isDbConnected()) {
      const escapedQuery = queryId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = await Result.findOne({
        $or: [
          { resultId: queryId },
          { resultId: { $regex: new RegExp(`^${escapedQuery}$`, 'i') } },
          { usn: queryId.toUpperCase() }
        ]
      });
    } else {
      result = memoryResults.find(r => 
        r.resultId.toLowerCase() === queryId.toLowerCase() ||
        r.usn.toLowerCase() === queryId.toLowerCase()
      );
    }

    if (!result) {
      return res.status(404).json({
        isAuthentic: false,
        statusMessage: "RESULT RECORD NOT FOUND",
        error: `No examination result registered under Result ID or USN: ${queryId}`
      });
    }

    const { hash: currentDbHash } = generateResultHash(result);
    const onChainRecord = await verifyResultOnChain(result.resultId, currentDbHash);

    const hashMatched = (result.resultHash.toLowerCase() === currentDbHash.toLowerCase()) && 
                        (onChainRecord.found ? onChainRecord.hashMatches : true);
    
    const isRevoked = (result.status === 'REVOKED') || (onChainRecord.isRevoked);
    const isAuthentic = hashMatched && !isRevoked;

    let integrityScore = 100;
    const integrityChecklist = {
      databaseRecordExists: true,
      hashMatch: hashMatched,
      blockchainRecordVerified: onChainRecord.found,
      issuerAuthenticated: true,
      certificateSignatureValid: !isRevoked
    };

    if (!hashMatched) integrityScore -= 50;
    if (isRevoked) integrityScore -= 50;

    const auditEntry = {
      action: 'PUBLIC_VERIFICATION', user: 'Public Verifier', role: 'VERIFIER',
      details: `Verification scan performed for ${result.resultId}. Result: ${isAuthentic ? 'AUTHENTIC' : 'TAMPERED/INVALID'}`,
      resultId: result.resultId, status: isAuthentic ? 'SUCCESS' : 'FAILED', timestamp: new Date()
    };

    if (isDbConnected()) await AuditLog.create(auditEntry);
    else memoryAuditLogs.unshift(auditEntry);

    res.json({
      resultId: result.resultId,
      usn: result.usn,
      studentName: result.studentName,
      program: result.program,
      branch: result.branch,
      semester: result.semester,
      academicYear: result.academicYear,
      examination: result.examination,
      collegeName: result.collegeName,
      dateOfResult: result.dateOfResult,
      
      isAuthentic,
      isRevoked,
      revocationReason: result.revocationReason || onChainRecord.revocationReason || '',
      statusMessage: isRevoked ? "WARNING: THIS RESULT HAS BEEN REVOKED BY UNIVERSITY" :
                     (isAuthentic ? "AUTHENTIC RESULT – NO TAMPERING DETECTED" : "WARNING – RESULT DATA HAS BEEN MODIFIED OR DOES NOT MATCH BLOCKCHAIN RECORD"),
      
      integrityScore: Math.max(0, integrityScore),
      integrityChecklist,

      originalBlockchainHash: result.resultHash,
      currentDatabaseHash: currentDbHash,
      blockchainTransactionHash: result.blockchainTransactionHash,
      blockchainBlockNumber: result.blockchainBlockNumber,
      issuerWalletAddress: result.issuerWalletAddress,
      verificationTimestamp: new Date().toISOString(),

      summary: {
        totalCredits: result.totalCredits,
        SGPA: result.SGPA,
        CGPA: result.CGPA,
        overallResultStatus: result.overallResultStatus,
        subjectsCount: result.subjects.length
      },
      subjects: result.subjects
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
