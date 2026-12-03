import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Layers, CheckCircle2, QrCode, ArrowRight, BarChart3 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.usn) {
      fetch(`/api/results?usn=${user.usn}`)
        .then(r => r.json())
        .then(data => {
          setResults(data);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [user]);

  const latestResult = results.length > 0 ? results[0] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
          
          {/* Welcome Header Card */}
          <div className="bg-gradient-to-r from-amber-600/20 via-slate-900 to-slate-900 border border-amber-500/20 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl">
            <div className="space-y-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">GM UNIVERSITY STUDENT PORTAL</span>
              <h1 className="text-3xl font-extrabold font-serif text-white">Welcome, {user?.name || 'Student'}!</h1>
              <p className="text-xs text-slate-300">
                USN: <strong className="text-amber-400 font-mono">{user?.usn || 'U24E01BS001'}</strong> | B.Tech Computer Science and Business Systems
              </p>
            </div>

            {latestResult && (
              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/student/results/${latestResult.resultId}`}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-3 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20"
                >
                  <Award className="w-4 h-4" />
                  <span>View Grade Sheet & QR Seal</span>
                </Link>
                <Link
                  to={`/verify/${latestResult.resultId}`}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-3 rounded-xl text-xs flex items-center gap-2 border border-slate-700"
                >
                  <QrCode className="w-4 h-4 text-amber-400" />
                  <span>Public Verify</span>
                </Link>
              </div>
            )}
          </div>

          {/* Academic Metrics */}
          {latestResult ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Current SGPA</span>
                <p className="text-3xl font-black text-amber-400">{latestResult.SGPA}</p>
                <p className="text-[10px] text-slate-500">Semester {latestResult.semester}</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Current CGPA</span>
                <p className="text-3xl font-black text-emerald-400">{latestResult.CGPA}</p>
                <p className="text-[10px] text-slate-500">Cumulative Overall</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Total Credits Earned</span>
                <p className="text-3xl font-black text-white">{latestResult.totalCredits}</p>
                <p className="text-[10px] text-slate-500">Core + Club Credits</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-2 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Overall Status</span>
                <p className="text-2xl font-black text-emerald-400 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" /> PASS
                </p>
                <p className="text-[10px] text-slate-500">{latestResult.examination}</p>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
              Loading examination performance metrics...
            </div>
          )}

          {/* Semester Performance Timeline */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Layers className="w-5 h-5 text-amber-400" /> Semester Performance Timeline
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(sem => {
                const resMatch = results.find(r => r.semester === sem);
                return (
                  <div key={sem} className={`p-4 rounded-xl border text-center space-y-2 ${
                    resMatch ? 'bg-slate-950 border-amber-500/40' : 'bg-slate-950/40 border-slate-800/80 opacity-60'
                  }`}>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Semester {sem}</span>
                    <p className="text-xl font-black text-amber-400">{resMatch ? resMatch.SGPA : '—'}</p>
                    <span className="text-[10px] text-emerald-400 font-semibold block">{resMatch ? 'COMPLETED (PASS)' : 'Upcoming'}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
}
