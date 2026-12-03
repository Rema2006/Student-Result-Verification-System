import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Database, 
  Cpu, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

export default function AdminTamperSimulator() {
  const [results, setResults] = useState([]);
  const [selectedResultId, setSelectedResultId] = useState('');
  const [targetSubjectCode, setTargetSubjectCode] = useState('');
  const [newSeeMarks, setNewSeeMarks] = useState(99);
  const [tamperResult, setTamperResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const { token } = useAuth();

  useEffect(() => {
    fetch('/api/results')
      .then(r => r.json())
      .then(data => {
        setResults(data);
        if (data.length > 0) {
          setSelectedResultId(data[0].resultId);
          if (data[0].subjects && data[0].subjects.length > 0) {
            setTargetSubjectCode(data[0].subjects[0].subjectCode);
          }
        }
      });
  }, []);

  const handleSelectResultChange = (id) => {
    setSelectedResultId(id);
    const found = results.find(r => r.resultId === id);
    if (found && found.subjects && found.subjects.length > 0) {
      setTargetSubjectCode(found.subjects[0].subjectCode);
    }
  };

  const handleRunTamperDemo = async () => {
    setLoading(true);
    setTamperResult(null);

    try {
      const res = await fetch(`/api/results/${selectedResultId}/tamper-test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subjectCode: targetSubjectCode,
          newSeeMarks: Number(newSeeMarks)
        })
      });

      const data = await res.json();
      setTamperResult(data);
    } catch (err) {
      alert("Tamper error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      await fetch(`/api/results/${selectedResultId}/restore-tamper`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      setTamperResult(null);
      alert("Result restored to authentic state!");
    } catch (err) {
      alert("Restore error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentSelectedObj = results.find(r => r.resultId === selectedResultId);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-6xl mx-auto">
          
          <div className="border-b border-slate-800 pb-4">
            <div className="inline-flex items-center space-x-2 bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-full text-rose-400 text-xs font-semibold mb-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Live Demonstration Sandbox</span>
            </div>
            <h1 className="text-3xl font-extrabold font-serif text-white">Result Tamper Detection Demonstration</h1>
            <p className="text-xs text-slate-400 mt-1">
              Demonstrate the primary core benefit of blockchain: Any unauthorized database modification breaks the SHA-256 canonical hash alignment against the Solidity smart contract.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Controls panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-400" /> Target Database Marksheet Configuration
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select Target Result ID</label>
                <select
                  value={selectedResultId}
                  onChange={(e) => handleSelectResultChange(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-amber-400 font-mono font-bold focus:outline-none"
                >
                  {results.map(r => (
                    <option key={r.resultId} value={r.resultId}>
                      {r.resultId} ({r.studentName} - {r.usn})
                    </option>
                  ))}
                </select>
              </div>

              {currentSelectedObj && (
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Select Subject to Modify</label>
                  <select
                    value={targetSubjectCode}
                    onChange={(e) => setTargetSubjectCode(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
                  >
                    {currentSelectedObj.subjects?.map(s => (
                      <option key={s.subjectCode} value={s.subjectCode}>
                        {s.subjectCode} - {s.subjectName} (Current SEE: {s.seeMarks})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">New Tampered SEE Mark</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newSeeMarks}
                  onChange={(e) => setNewSeeMarks(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-lg font-mono font-bold text-rose-400 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  onClick={handleRunTamperDemo}
                  disabled={loading}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-rose-500/20"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Execute Database Tamper</span>
                </button>

                <button
                  onClick={handleRestore}
                  disabled={loading}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-3.5 rounded-xl text-xs flex items-center justify-center space-x-1"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Restore</span>
                </button>
              </div>
            </div>

            {/* Results Output Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
                  <Cpu className="w-5 h-5 text-amber-400" /> SHA-256 On-Chain vs Database Verification
                </h3>

                {tamperResult ? (
                  <div className="space-y-4">
                    <div className="bg-rose-950/40 border border-rose-500/40 p-4 rounded-2xl text-center space-y-1">
                      <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
                      <h4 className="font-black text-rose-400 text-lg">RESULT INTEGRITY FAILED</h4>
                      <p className="text-xs text-rose-200">Database mark modified without on-chain consensus!</p>
                    </div>

                    <div className="space-y-3 text-xs font-mono">
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <span className="text-slate-500 font-sans block text-[10px]">Original Immutable Blockchain Hash:</span>
                        <p className="text-emerald-400 break-all">{tamperResult.originalBlockchainHash}</p>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-xl border border-rose-500/40">
                        <span className="text-slate-500 font-sans block text-[10px]">Tampered Database Hash:</span>
                        <p className="text-rose-400 font-bold break-all">{tamperResult.currentDatabaseHash}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-950/60 p-8 rounded-2xl border border-slate-800 text-center space-y-3">
                    <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto" />
                    <h4 className="font-bold text-white text-base">DATABASE & BLOCKCHAIN IN SYNC</h4>
                    <p className="text-xs text-slate-400">Select a target result and click "Execute Database Tamper" to observe SHA-256 mismatch detection.</p>
                  </div>
                )}
              </div>

              {currentSelectedObj && (
                <div className="pt-4 border-t border-slate-800 flex justify-between text-xs">
                  <span className="text-slate-500">Target USN: <strong className="text-white">{currentSelectedObj.usn}</strong></span>
                  <span className="text-slate-500">Current Status: <strong className="text-amber-400">{currentSelectedObj.status}</strong></span>
                </div>
              )}
            </div>

          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
}
