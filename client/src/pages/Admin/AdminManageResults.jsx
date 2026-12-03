import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileCheck, 
  Search, 
  ShieldAlert, 
  AlertTriangle, 
  Eye, 
  History, 
  QrCode, 
  RefreshCw,
  Ban,
  CheckCircle2
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

export default function AdminManageResults() {
  const [results, setResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [revokeModalResult, setRevokeModalResult] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [historyModalResult, setHistoryModalResult] = useState(null);

  const { token } = useAuth();

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/results');
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const handleRevokeSubmit = async () => {
    if (!revokeModalResult) return;
    try {
      const res = await fetch(`/api/results/${revokeModalResult.resultId}/revoke`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reason: revokeReason })
      });
      const data = await res.json();
      setRevokeModalResult(null);
      setRevokeReason('');
      fetchResults();
    } catch (err) {
      alert("Revocation error: " + err.message);
    }
  };

  const handleTamperTest = async (resultId) => {
    try {
      const res = await fetch(`/api/results/${resultId}/tamper-test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newSeeMarks: 99 })
      });
      const data = await res.json();
      alert(`[DEMO TAMPER] Database mark modified! SHA-256 Hash Mismatch: ${data.hashMismatchDetected}`);
      fetchResults();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRestoreTamper = async (resultId) => {
    try {
      const res = await fetch(`/api/results/${resultId}/restore-tamper`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      fetchResults();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = results
    .filter(r => 
      r.resultId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.studentName.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => a.usn.localeCompare(b.usn));

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h1 className="text-3xl font-extrabold font-serif text-white">Manage Examination Results</h1>
              <p className="text-xs text-slate-400 mt-1">Review registered marksheets, run tamper simulations, or manage blockchain revocations</p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search USN, Result ID, or Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Result ID / USN</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3 text-center">Sem</th>
                    <th className="px-4 py-3 text-center">SGPA / CGPA</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3">SHA-256 Hash</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {filtered.map((r) => (
                    <tr key={r.resultId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-mono font-bold text-amber-400">{r.resultId}</p>
                        <p className="text-[10px] text-slate-400 font-mono">USN: {r.usn}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-white">{r.studentName}</td>
                      <td className="px-4 py-3 text-center font-bold">{r.semester}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-black text-amber-400">{r.SGPA}</span>
                        <span className="text-[10px] text-slate-500 block">CGPA: {r.CGPA}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {r.status === 'REVOKED' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            REVOKED
                          </span>
                        ) : r.status === 'MODIFIED' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            TAMPERED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            ACTIVE
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-[10px] text-slate-400 block truncate max-w-[140px]">{r.resultHash}</span>
                      </td>
                      <td className="px-4 py-3 text-center space-x-2">
                        <Link
                          to={`/verify/${r.resultId}`}
                          className="p-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 rounded-lg inline-flex"
                          title="View Certificate / Verify"
                        >
                          <QrCode className="w-4 h-4" />
                        </Link>

                        {r.status === 'MODIFIED' ? (
                          <button
                            onClick={() => handleRestoreTamper(r.resultId)}
                            className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg inline-flex"
                            title="Restore Clean Data"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleTamperTest(r.resultId)}
                            className="p-1.5 bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg inline-flex"
                            title="Simulate Tampering"
                          >
                            <ShieldAlert className="w-4 h-4" />
                          </button>
                        )}

                        {r.status !== 'REVOKED' && (
                          <button
                            onClick={() => setRevokeModalResult(r)}
                            className="p-1.5 bg-slate-950 hover:bg-rose-950 text-rose-400 rounded-lg inline-flex"
                            title="Revoke Result on Blockchain"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Revocation Modal */}
          {revokeModalResult && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4">
                <div className="flex items-center space-x-3 text-amber-400">
                  <AlertTriangle className="w-6 h-6" />
                  <h3 className="font-bold text-lg text-white">Revoke Result on Blockchain</h3>
                </div>
                <p className="text-xs text-slate-300">
                  You are about to revoke <strong className="text-amber-400">{revokeModalResult.resultId}</strong>. The historical record will remain preserved on the blockchain with status updated to <strong>REVOKED</strong>.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Reason for Revocation</label>
                  <textarea
                    rows={3}
                    placeholder="Enter administrative reason for revocation..."
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button onClick={() => setRevokeModalResult(null)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs">Cancel</button>
                  <button onClick={handleRevokeSubmit} className="px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs">Confirm Revocation</button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      <Footer />
    </div>
  );
}
