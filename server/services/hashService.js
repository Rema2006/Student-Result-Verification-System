const crypto = require('crypto');

/**
 * Generates a deterministic canonical JSON string and SHA-256 hash for a result object.
 */
function createCanonicalJson(result) {
  const sortedSubjects = (result.subjects || []).map(s => ({
    code: (s.subjectCode || '').trim().toUpperCase(),
    name: (s.subjectName || '').trim(),
    credits: Number(s.credits || 0),
    internal: Number(s.internalMarks || 0),
    see: Number(s.seeMarks || 0),
    total: Number(s.totalMarks || 0),
    grade: (s.grade || '').trim(),
    gradePoint: Number(s.gradePoint || 0),
    coMarks: s.coMarks ? {
      co1: Number(s.coMarks.co1 || 0),
      co2: Number(s.coMarks.co2 || 0),
      co3: Number(s.coMarks.co3 || 0),
      co4: Number(s.coMarks.co4 || 0),
      co5: Number(s.coMarks.co5 || 0)
    } : { co1: 0, co2: 0, co3: 0, co4: 0, co5: 0 }
  })).sort((a, b) => a.code.localeCompare(b.code));

  const canonicalPayload = {
    institution: "GM UNIVERSITY, Davangere",
    resultId: (result.resultId || '').trim(),
    usn: (result.usn || '').trim().toUpperCase(),
    studentName: (result.studentName || '').trim(),
    program: (result.program || 'B.Tech').trim(),
    branch: (result.branch || '').trim(),
    semester: Number(result.semester || 0),
    academicYear: (result.academicYear || '').trim(),
    examination: (result.examination || '').trim(),
    subjects: sortedSubjects,
    totalCredits: Number(result.totalCredits || 0),
    totalWeightedGradePoints: Number(result.totalWeightedGradePoints || 0),
    SGPA: Number(Number(result.SGPA || 0).toFixed(2)),
    CGPA: Number(Number(result.CGPA || 0).toFixed(2)),
    overallPercentage: Number(Number(result.overallPercentage || 0).toFixed(2)),
    overallResultStatus: (result.overallResultStatus || 'PASS').trim()
  };

  return canonicalPayload;
}

function generateResultHash(result) {
  const canonicalPayload = createCanonicalJson(result);
  const jsonString = JSON.stringify(canonicalPayload);
  const hash = crypto.createHash('sha256').update(jsonString).digest('hex');
  return {
    hash: '0x' + hash,
    canonicalJson: jsonString
  };
}

module.exports = {
  createCanonicalJson,
  generateResultHash
};
