import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  Calculator, 
  Eye, 
  Cpu, 
  QrCode, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  ArrowRight, 
  ArrowLeft,
  ShieldCheck,
  Award
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

export default function AdminAddResult() {
  const [step, setStep] = useState(1);
  const { token } = useAuth();
  const navigate = useNavigate();

  // Step 1: Student Info
  const [usn, setUsn] = useState('U24E01BS001');
  const [studentName, setStudentName] = useState('Ananya M');
  const [program, setProgram] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Science and Business Systems');
  const [registeredStudents, setRegisteredStudents] = useState([]);

  useEffect(() => {
    fetch('/api/results/students')
      .then(r => r.json())
      .then(list => {
        if (Array.isArray(list)) {
          const sorted = [...list].sort((a, b) => a.usn.localeCompare(b.usn));
          setRegisteredStudents(sorted);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectExistingStudent = (selectedUsn) => {
    const found = registeredStudents.find(s => s.usn === selectedUsn);
    if (found) {
      setUsn(found.usn);
      setStudentName(found.name);
      if (found.program) setProgram(found.program);
      if (found.branch) setBranch(found.branch);
    }
  };

  // Step 2: Semester Info
  const [semester, setSemester] = useState(4);
  const [academicYear, setAcademicYear] = useState('2025-26');
  const [examination, setExamination] = useState('SEE July 2026');

  // Step 3 & 4: Subject Details + Marks + CO-wise Marks
  const [subjects, setSubjects] = useState([
    {
      subjectCode: 'UE24CS2401',
      subjectName: 'Artificial Intelligence & Machine Learning',
      credits: 3,
      internalMarks: 44,
      seeMarks: 48,
      maxMarks: 100,
      co1: 85, co2: 88, co3: 90, co4: 92, co5: 91
    },
    {
      subjectCode: 'UE24CS2402',
      subjectName: 'Software Development Methodologies',
      credits: 3,
      internalMarks: 42,
      seeMarks: 45,
      maxMarks: 100,
      co1: 82, co2: 85, co3: 84, co4: 88, co5: 86
    },
    {
      subjectCode: 'UE24CS2403',
      subjectName: 'Discrete Structures for Computing',
      credits: 3,
      internalMarks: 38,
      seeMarks: 40,
      maxMarks: 100,
      co1: 75, co2: 78, co3: 76, co4: 80, co5: 79
    },
    {
      subjectCode: 'UE24CS2404',
      subjectName: 'Unstructured Data and NoSQL Technologies',
      credits: 3,
      internalMarks: 46,
      seeMarks: 49,
      maxMarks: 100,
      co1: 90, co2: 92, co3: 94, co4: 95, co5: 94
    },
    {
      subjectCode: 'UE24CS2405',
      subjectName: 'Automata Theory and Computations',
      credits: 3,
      internalMarks: 39,
      seeMarks: 42,
      maxMarks: 100,
      co1: 78, co2: 80, co3: 82, co4: 81, co5: 83
    }
  ]);

  // Calculated Results
  const [calculatedSummary, setCalculatedSummary] = useState(null);
  const [generatedHash, setGeneratedHash] = useState('');
  const [canonicalJsonStr, setCanonicalJsonStr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddSubject = () => {
    setSubjects([...subjects, {
      subjectCode: `UE24CS240${subjects.length + 1}`,
      subjectName: 'Elective Subject',
      credits: 3,
      internalMarks: 40,
      seeMarks: 45,
      maxMarks: 100,
      co1: 80, co2: 80, co3: 80, co4: 80, co5: 80
    }]);
  };

  const handleRemoveSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const handleSubjectChange = (index, field, value) => {
    const updated = [...subjects];
    updated[index][field] = value;
    setSubjects(updated);
  };

  // Grade helper
  const getGradeInfo = (total) => {
    const m = Number(total);
    if (m >= 91) return { grade: 'O', pt: 10 };
    if (m >= 81) return { grade: 'A+', pt: 9 };
    if (m >= 71) return { grade: 'A', pt: 8 };
    if (m >= 61) return { grade: 'B+', pt: 7 };
    if (m >= 51) return { grade: 'B', pt: 6 };
    if (m >= 40) return { grade: 'C', pt: 5 };
    return { grade: 'D', pt: 0 };
  };

  // Run auto calculations when moving to Step 5 (Calculation)
  useEffect(() => {
    if (step >= 5) {
      let totalCreds = 0;
      let totalPts = 0;
      let totalPctSum = 0;

      const processed = subjects.map(s => {
        const total = Number(s.internalMarks || 0) + Number(s.seeMarks || 0);
        const { grade, pt } = getGradeInfo(total);
        totalCreds += Number(s.credits);
        totalPts += (Number(s.credits) * pt);
        totalPctSum += (total / Number(s.maxMarks || 100)) * 100;
        return { ...s, total, grade, pt };
      });

      const sgpa = totalCreds > 0 ? (totalPts / totalCreds).toFixed(2) : 0;
      const overallPct = subjects.length > 0 ? (totalPctSum / subjects.length).toFixed(2) : 0;

      setCalculatedSummary({
        processed,
        totalCreds,
        totalPts,
        sgpa: Number(sgpa),
        cgpa: Number(sgpa), // Semester 4 baseline
        overallPct: Number(overallPct)
      });
    }
  }, [step, subjects]);

  // Submit & Register on Blockchain
  const handleBlockchainRegister = async () => {
    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        usn,
        studentName,
        program,
        branch,
        semester: Number(semester),
        academicYear,
        examination,
        subjects: subjects.map(s => ({
          subjectCode: s.subjectCode,
          subjectName: s.subjectName,
          credits: Number(s.credits),
          internalMarks: Number(s.internalMarks),
          seeMarks: Number(s.seeMarks),
          maxMarks: Number(s.maxMarks),
          coMarks: {
            co1: Number(s.co1),
            co2: Number(s.co2),
            co3: Number(s.co3),
            co4: Number(s.co4),
            co5: Number(s.co5)
          }
        }))
      };

      const res = await fetch('/api/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      setSuccessReceipt(data);
      setGeneratedHash(data.result.resultHash);
      setCanonicalJsonStr(data.canonicalJson);
      setStep(8); // Move to final receipt & certificate step
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const stepsList = [
    'Student Info',
    'Semester Info',
    'Subjects & Credits',
    'Marks & CO-Wise',
    'Auto Grade & SGPA',
    'Canonical JSON Preview',
    'Blockchain Registration',
    'Certificate & QR Proof'
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-6xl mx-auto">
          
          <div className="border-b border-slate-800 pb-4">
            <h1 className="text-3xl font-extrabold font-serif text-white">8-Step Examination Result Registration</h1>
            <p className="text-xs text-slate-400 mt-1">Register student marksheets with SHA-256 canonical hash & Solidity Smart Contract</p>
          </div>

          {/* Progress Step Bar */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800">
            {stepsList.map((stName, idx) => {
              const curStep = idx + 1;
              return (
                <div
                  key={stName}
                  onClick={() => { if (curStep < step) setStep(curStep); }}
                  className={`text-center py-2 px-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                    curStep === step
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : curStep < step
                        ? 'bg-slate-800 text-emerald-400'
                        : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Step {curStep}: {stName}
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 px-4 py-3 rounded-xl text-xs">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: Student Information */}
          {step === 1 && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" /> Step 1: Student Information
              </h3>

              {/* Registered Student Quick Picker */}
              {registeredStudents.length > 0 && (
                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <span className="text-slate-400 font-semibold flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-400" />
                    Load Profile from Student Directory:
                  </span>
                  <select
                    onChange={(e) => handleSelectExistingStudent(e.target.value)}
                    value={usn}
                    className="bg-slate-900 border border-slate-700 text-amber-400 font-mono text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                  >
                    <option value="">-- Choose a Student --</option>
                    {registeredStudents.map(s => (
                      <option key={s.usn} value={s.usn}>
                        {s.usn} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Student USN</label>
                  <input
                    type="text"
                    value={usn}
                    onChange={(e) => setUsn(e.target.value.toUpperCase())}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-amber-400 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Student Full Name</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Program</label>
                  <input
                    type="text"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Branch</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2"
                >
                  <span>Next: Semester Info</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Semester Information */}
          {step === 2 && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" /> Step 2: Semester & Academic Examination
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Semester</label>
                  <input
                    type="number"
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Examination Title</label>
                  <input
                    type="text"
                    value={examination}
                    onChange={(e) => setExamination(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(1)} className="bg-slate-800 px-5 py-2.5 rounded-xl text-xs font-semibold">Back</button>
                <button onClick={() => setStep(3)} className="bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2">Next: Subject Details →</button>
              </div>
            </div>
          )}

          {/* STEP 3 & 4: Subjects & Marks Entry */}
          {(step === 3 || step === 4) && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-amber-400" />
                  {step === 3 ? 'Step 3: Subject & Credit Configuration' : 'Step 4: Marks & CO1-CO5 Attainment Entry'}
                </h3>
                <button
                  onClick={handleAddSubject}
                  className="bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Subject
                </button>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {subjects.map((sub, idx) => (
                  <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-400">Subject #{idx + 1}</span>
                      {subjects.length > 1 && (
                        <button onClick={() => handleRemoveSubject(idx)} className="text-rose-400 hover:text-rose-300">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-400 text-[10px]">Subject Code</label>
                        <input
                          type="text"
                          value={sub.subjectCode}
                          onChange={(e) => handleSubjectChange(idx, 'subjectCode', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg font-mono text-amber-400 font-bold"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-400 text-[10px]">Subject Name</label>
                        <input
                          type="text"
                          value={sub.subjectName}
                          onChange={(e) => handleSubjectChange(idx, 'subjectName', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 text-[10px]">Credits</label>
                        <input
                          type="number"
                          value={sub.credits}
                          onChange={(e) => handleSubjectChange(idx, 'credits', Number(e.target.value))}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg font-bold text-center"
                        />
                      </div>
                    </div>

                    {step === 4 && (
                      <div className="pt-2 border-t border-slate-800/80 space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                          <div>
                            <label className="block text-slate-400 text-[10px]">Internal Marks (Max 50)</label>
                            <input
                              type="number"
                              value={sub.internalMarks}
                              onChange={(e) => handleSubjectChange(idx, 'internalMarks', Number(e.target.value))}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg font-bold text-center text-emerald-400"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-400 text-[10px]">SEE Marks (Max 50)</label>
                            <input
                              type="number"
                              value={sub.seeMarks}
                              onChange={(e) => handleSubjectChange(idx, 'seeMarks', Number(e.target.value))}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg font-bold text-center text-emerald-400"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-400 text-[10px]">Total Marks</label>
                            <div className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg font-black text-center text-amber-400">
                              {Number(sub.internalMarks || 0) + Number(sub.seeMarks || 0)} / 100
                            </div>
                          </div>
                        </div>

                        {/* CO Marks Entry */}
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Course Outcome (CO1 - CO5) Marks (%)</p>
                          <div className="grid grid-cols-5 gap-2 text-center text-xs">
                            {['co1', 'co2', 'co3', 'co4', 'co5'].map((coKey) => (
                              <div key={coKey}>
                                <span className="block text-[10px] text-slate-500 font-bold uppercase">{coKey}</span>
                                <input
                                  type="number"
                                  value={sub[coKey]}
                                  onChange={(e) => handleSubjectChange(idx, coKey, Number(e.target.value))}
                                  className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-center font-bold text-white text-xs"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                ))}
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(step - 1)} className="bg-slate-800 px-5 py-2.5 rounded-xl text-xs font-semibold">Back</button>
                <button onClick={() => setStep(step + 1)} className="bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2">
                  <span>{step === 3 ? 'Next: Enter Marks & COs' : 'Next: Auto Grade & SGPA'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Auto Grade & SGPA Preview */}
          {step === 5 && calculatedSummary && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" /> Step 5: Automated Grade & SGPA Calculation Breakdown
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Total Credits</p>
                  <p className="text-2xl font-black text-white">{calculatedSummary.totalCreds}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Calculated SGPA</p>
                  <p className="text-2xl font-black text-amber-400">{calculatedSummary.sgpa}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Overall Percentage</p>
                  <p className="text-2xl font-black text-emerald-400">{calculatedSummary.overallPct}%</p>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
                    <tr>
                      <th className="px-3 py-2.5">Code</th>
                      <th className="px-3 py-2.5">Subject</th>
                      <th className="px-3 py-2.5 text-center">Credits</th>
                      <th className="px-3 py-2.5 text-center">Total Marks</th>
                      <th className="px-3 py-2.5 text-center">Grade</th>
                      <th className="px-3 py-2.5 text-center">Grade Point</th>
                      <th className="px-3 py-2.5 text-center">Weighted Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                    {calculatedSummary.processed.map(s => (
                      <tr key={s.subjectCode}>
                        <td className="px-3 py-2.5 font-mono text-amber-400 font-bold">{s.subjectCode}</td>
                        <td className="px-3 py-2.5 text-slate-200">{s.subjectName}</td>
                        <td className="px-3 py-2.5 text-center font-bold">{s.credits}</td>
                        <td className="px-3 py-2.5 text-center font-bold text-white">{s.total} / 100</td>
                        <td className="px-3 py-2.5 text-center font-black text-amber-400">{s.grade}</td>
                        <td className="px-3 py-2.5 text-center font-bold">{s.pt}</td>
                        <td className="px-3 py-2.5 text-center font-mono font-bold text-emerald-400">{s.credits * s.pt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(4)} className="bg-slate-800 px-5 py-2.5 rounded-xl text-xs font-semibold">Back</button>
                <button onClick={() => setStep(6)} className="bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2">Next: Canonical JSON Preview →</button>
              </div>
            </div>
          )}

          {/* STEP 6 & 7: Canonical JSON & Register on Blockchain */}
          {(step === 6 || step === 7) && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-amber-400" />
                {step === 6 ? 'Step 6: Canonical JSON Structure Preview' : 'Step 7: Confirm Solidity Smart Contract Registration'}
              </h3>

              <div className="space-y-2">
                <p className="text-xs text-slate-400">
                  Deterministic sorted canonical JSON structure that will be SHA-256 hashed before registration on the smart contract.
                </p>
                <pre className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-[11px] font-mono text-emerald-400 max-h-64 overflow-y-auto">
                  {JSON.stringify({
                    institution: "GM UNIVERSITY, Davangere",
                    usn,
                    studentName,
                    program,
                    branch,
                    semester,
                    academicYear,
                    subjects: subjects.map(s => ({
                      code: s.subjectCode,
                      credits: s.credits,
                      total: Number(s.internalMarks) + Number(s.seeMarks)
                    })),
                    SGPA: calculatedSummary?.sgpa
                  }, null, 2)}
                </pre>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(step - 1)} className="bg-slate-800 px-5 py-2.5 rounded-xl text-xs font-semibold">Back</button>
                <button
                  onClick={handleBlockchainRegister}
                  disabled={submitting}
                  className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-7 py-3.5 rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{submitting ? 'Registering on Blockchain...' : 'Execute Blockchain Transaction'}</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: Success Receipt & QR Certificate */}
          {step === 8 && successReceipt && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold font-serif text-white">Result Successfully Sealed on Blockchain!</h2>
              <p className="text-xs text-slate-300">
                The result hash has been immutably registered on the GM University Solidity Smart Contract.
              </p>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left space-y-2 text-xs font-mono">
                <p><span className="text-slate-500">Result ID:</span> <strong className="text-amber-400">{successReceipt.result.resultId}</strong></p>
                <p><span className="text-slate-500">SHA-256 Hash:</span> <span className="text-emerald-400 break-all">{successReceipt.result.resultHash}</span></p>
                <p><span className="text-slate-500">Tx Hash:</span> <span className="text-slate-300 break-all">{successReceipt.blockchainReceipt.transactionHash}</span></p>
              </div>

              <div className="flex justify-center gap-4">
                <button
                  onClick={() => navigate(`/verify/${successReceipt.result.resultId}`)}
                  className="bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  <span>View Verification Certificate</span>
                </button>
                <button
                  onClick={() => navigate('/admin/manage-results')}
                  className="bg-slate-800 text-slate-200 font-semibold px-6 py-3 rounded-xl text-sm"
                >
                  Manage All Results
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      <Footer />
    </div>
  );
}
