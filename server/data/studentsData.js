/**
 * Complete Student List and Result Data Generator for GM University
 * Based on the official University Student List
 */

const RAW_STUDENTS = [
  { usn: 'U24E01BS001', name: 'Ananya M', baseGpa: 9.35, phone: '+91 98450 11001' },
  { usn: 'U24E01BS002', name: 'BHAGYALAKSHMI T', baseGpa: 8.85, phone: '+91 98450 11002' },
  { usn: 'U24E01BS003', name: 'Chaithanya Halappa Dyamakkanavar', baseGpa: 8.95, phone: '+91 98450 11003' },
  { usn: 'U24E01BS004', name: 'Darshan G M', baseGpa: 8.70, phone: '+91 98450 11004' },
  { usn: 'U24E01BS005', name: 'Geethanjali S', baseGpa: 9.15, phone: '+91 98450 11005' },
  { usn: 'U24E01BS006', name: 'GURURAJ NAIK L', baseGpa: 8.60, phone: '+91 98450 11006' },
  { usn: 'U24E01BS007', name: 'Jeevan L R', baseGpa: 8.50, phone: '+91 98450 11007' },
  { usn: 'U24E01BS008', name: 'Kousalya H B', baseGpa: 9.10, phone: '+91 98450 11008' },
  { usn: 'U24E01BS009', name: 'Koushik S', baseGpa: 8.80, phone: '+91 98450 11009' },
  { usn: 'U24E01BS010', name: 'Ningaraj manjunath unki', baseGpa: 8.65, phone: '+91 98450 11010' },
  { usn: 'U24E01BS011', name: 'Nithin S M', baseGpa: 9.35, phone: '+91 98450 11011' },
  { usn: 'U24E01BS013', name: 'Rahul D N', baseGpa: 8.65, phone: '+91 98450 11013' },
  { usn: 'U24E01BS015', name: 'RAMYA SADASHIV JIRALI', baseGpa: 9.40, phone: '+91 98450 11015' },
  { usn: 'U24E01BS016', name: 'Rema', baseGpa: 9.15, phone: '+91 98450 11016' },
  { usn: 'U24E01BS017', name: 'Sm Pooja', baseGpa: 8.10, phone: '+91 98450 11017' },
  { usn: 'U24E01BS018', name: 'Sadhana p s', baseGpa: 8.20, phone: '+91 98450 11018' },
  { usn: 'U24E01BS019', name: 'Saniya R Kadur', baseGpa: 8.05, phone: '+91 98450 11019' },
  { usn: 'U24E01BS020', name: 'SHREYASHREE BIDARI', baseGpa: 8.30, phone: '+91 98450 11020' },
  { usn: 'U24E01BS021', name: 'Siddarth D Gowda', baseGpa: 8.85, phone: '+91 98450 11021' },
  { usn: 'U24E01BS022', name: 'Tulasi M Chavan', baseGpa: 8.70, phone: '+91 98450 11022' },
  { usn: 'U24E01BS023', name: 'Umarfaruq D S', baseGpa: 8.80, phone: '+91 98450 11023' },
  { usn: 'U24E01BS024', name: 'Vinu naik', baseGpa: 9.45, phone: '+91 98450 11024' },
  { usn: 'U24E01BS026', name: 'Prajwal Siddharth HV', baseGpa: 8.90, phone: '+91 98450 11026' },
  { usn: 'U24E01BS027', name: 'sanjeev laxman', baseGpa: 8.55, phone: '+91 98450 11027' }
];

const BASE_SUBJECT_TEMPLATES = [
  {
    subjectCode: 'UE24CS2401',
    subjectName: 'Artificial Intelligence & Machine Learning',
    credits: 3,
    internalMax: 50,
    seeMax: 50
  },
  {
    subjectCode: 'UE24CS2402',
    subjectName: 'Software Development Methodologies',
    credits: 3,
    internalMax: 50,
    seeMax: 50
  },
  {
    subjectCode: 'UE24CS2403',
    subjectName: 'Discrete Structures for Computing',
    credits: 3,
    internalMax: 50,
    seeMax: 50
  },
  {
    subjectCode: 'UE24CS2404',
    subjectName: 'Unstructured Data and NoSQL Technologies',
    credits: 3,
    internalMax: 50,
    seeMax: 50
  },
  {
    subjectCode: 'UE24CS2405',
    subjectName: 'Automata Theory and Computations',
    credits: 3,
    internalMax: 50,
    seeMax: 50
  },
  {
    subjectCode: 'UE24CS2406',
    subjectName: 'Project Based Learning on AIML / NOSQL',
    credits: 2,
    internalMax: 50,
    seeMax: 50
  },
  {
    subjectCode: 'UE24CS2407',
    subjectName: 'Power BI & Data Visualization',
    credits: 2,
    internalMax: 50,
    seeMax: 50
  }
];

function generateStudentMarks(student, studentIndex) {
  const gpa = student.baseGpa;
  const factor = (gpa - 8.0) / 2.0; // 0.0 to 1.0

  return BASE_SUBJECT_TEMPLATES.map((tmpl, subIdx) => {
    // Generate deterministic marks per student and subject
    const seed = ((studentIndex * 17) + (subIdx * 23)) % 7;
    const internal = Math.min(50, Math.max(38, Math.round(41 + (factor * 7) + (seed % 3))));
    const see = Math.min(50, Math.max(38, Math.round(40 + (factor * 8) + ((seed + 1) % 3))));

    const coBase = Math.round(78 + (factor * 16));
    return {
      subjectCode: tmpl.subjectCode,
      subjectName: tmpl.subjectName,
      credits: tmpl.credits,
      internalMarks: internal,
      seeMarks: see,
      maxMarks: 100,
      coMarks: {
        co1: Math.min(98, coBase + (seed % 4)),
        co2: Math.min(98, coBase + ((seed + 1) % 4)),
        co3: Math.min(98, coBase + ((seed + 2) % 4)),
        co4: Math.min(98, coBase + ((seed + 3) % 4)),
        co5: Math.min(98, coBase + (seed % 3))
      }
    };
  });
}

module.exports = {
  RAW_STUDENTS,
  generateStudentMarks
};
