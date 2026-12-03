/**
 * Grade system according to GM University guidelines:
 * O   = 91-100 = 10 points
 * A+  = 81-90  = 9 points
 * A   = 71-80  = 8 points
 * B+  = 61-70  = 7 points
 * B   = 51-60  = 6 points
 * C   = 40-50  = 5 points
 * D   = Below 40 = 0 points (FAIL)
 */

function calculateGradeAndPoints(totalMarks) {
  const marks = Number(totalMarks);
  if (marks >= 91) return { grade: 'O', gradePoint: 10, status: 'PASS' };
  if (marks >= 81) return { grade: 'A+', gradePoint: 9, status: 'PASS' };
  if (marks >= 71) return { grade: 'A', gradePoint: 8, status: 'PASS' };
  if (marks >= 61) return { grade: 'B+', gradePoint: 7, status: 'PASS' };
  if (marks >= 51) return { grade: 'B', gradePoint: 6, status: 'PASS' };
  if (marks >= 40) return { grade: 'C', gradePoint: 5, status: 'PASS' };
  return { grade: 'D', gradePoint: 0, status: 'FAIL' };
}

function processSubjectMarks(subject, slNo) {
  const internalMarks = Number(subject.internalMarks || 0);
  const seeMarks = Number(subject.seeMarks || 0);
  const maxMarks = Number(subject.maxMarks || 100);
  const totalMarks = Math.min(maxMarks, internalMarks + seeMarks);
  const percentage = Number(((totalMarks / maxMarks) * 100).toFixed(2));
  
  const { grade, gradePoint, status } = calculateGradeAndPoints(totalMarks);

  // Process CO marks (assuming each CO max is 20 if scale is 100 total, or percentage directly)
  const co = subject.coMarks || { co1: 75, co2: 80, co3: 70, co4: 85, co5: 78 };
  const co1 = Number(co.co1 || 0);
  const co2 = Number(co.co2 || 0);
  const co3 = Number(co.co3 || 0);
  const co4 = Number(co.co4 || 0);
  const co5 = Number(co.co5 || 0);

  const avgCoScore = Number(((co1 + co2 + co3 + co4 + co5) / 5).toFixed(2));

  return {
    slNo: slNo,
    subjectCode: (subject.subjectCode || '').trim().toUpperCase(),
    subjectName: (subject.subjectName || '').trim(),
    credits: Number(subject.credits || 0),
    internalMarks,
    seeMarks,
    totalMarks,
    maxMarks,
    percentage,
    grade,
    gradePoint,
    resultStatus: status,
    coMarks: { co1, co2, co3, co4, co5 },
    coAttainmentPercentage: avgCoScore
  };
}

function calculateResultSummary(processedSubjects, previousCgpa = 8.5) {
  let totalCredits = 0;
  let totalWeightedGradePoints = 0;
  let totalPercentageSum = 0;
  let hasFailedSubject = false;

  let sumCo1 = 0, sumCo2 = 0, sumCo3 = 0, sumCo4 = 0, sumCo5 = 0;
  let count = processedSubjects.length;

  processedSubjects.forEach(s => {
    totalCredits += s.credits;
    totalWeightedGradePoints += (s.credits * s.gradePoint);
    totalPercentageSum += s.percentage;
    if (s.resultStatus === 'FAIL') hasFailedSubject = true;

    sumCo1 += s.coMarks.co1;
    sumCo2 += s.coMarks.co2;
    sumCo3 += s.coMarks.co3;
    sumCo4 += s.coMarks.co4;
    sumCo5 += s.coMarks.co5;
  });

  const SGPA = totalCredits > 0 ? Number((totalWeightedGradePoints / totalCredits).toFixed(2)) : 0.00;
  const overallPercentage = count > 0 ? Number((totalPercentageSum / count).toFixed(2)) : 0.00;
  
  // Combine with previous CGPA
  const CGPA = Number(((SGPA + previousCgpa) / 2).toFixed(2));

  const coSummary = {
    co1Avg: count > 0 ? Number((sumCo1 / count).toFixed(2)) : 0,
    co2Avg: count > 0 ? Number((sumCo2 / count).toFixed(2)) : 0,
    co3Avg: count > 0 ? Number((sumCo3 / count).toFixed(2)) : 0,
    co4Avg: count > 0 ? Number((sumCo4 / count).toFixed(2)) : 0,
    co5Avg: count > 0 ? Number((sumCo5 / count).toFixed(2)) : 0,
    overallAttainment: count > 0 ? Number(((sumCo1 + sumCo2 + sumCo3 + sumCo4 + sumCo5) / (count * 5)).toFixed(2)) : 0
  };

  return {
    totalCredits,
    coreCredits: totalCredits,
    cumulativeCredits: totalCredits * 4, // 4 semesters
    totalWeightedGradePoints,
    SGPA,
    CGPA,
    overallPercentage,
    overallResultStatus: hasFailedSubject ? 'FAIL' : 'PASS',
    coSummary
  };
}

module.exports = {
  calculateGradeAndPoints,
  processSubjectMarks,
  calculateResultSummary
};
