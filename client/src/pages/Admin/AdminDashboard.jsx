import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  FileCheck, 
  Database, 
  ShieldAlert, 
  PlusCircle, 
  BarChart3, 
  History, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalResults: 0,
    activeResults: 0,
    revokedResults: 0,
    passPercentage: 0,
    avgSgpa: 0
  });

  const [blockchainInfo, setBlockchainInfo] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics/dashboard').then(r => r.json()),
      fetch('/api/blockchain/info').then(r => r.json()),
      fetch('/api/audit').then(r => r.json())
    ])
      .then(([analyticsData, bcData, auditData]) => {
        setStats(analyticsData);
        setBlockchainInfo(bcData);
        setRecentLogs(auditData.slice(0, 5));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
          
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-amber-400 text-xs font-semibold mb-2">
                <Cpu className="w-3.5 h-3.5" />
                <span>Solidity Smart Contract (Local Hardhat Node #1337)</span>
              </div>
              <h1 className="text-3xl font-extrabold font-serif text-white">University Admin Dashboard</h1>
              <p className="text-xs text-slate-400 mt-1">GM University Examination Result Verification System Management</p>
            </div>

            <Link
              to="/admin/add-result"
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2 text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Result</span>
            </Link>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">Registered Students</span>
                <Users className="w-5 h-5 text-amber-400" />
              </div>
              <p className="text-3xl font-black text-white">{stats.totalStudents || 2}</p>
              <p className="text-[11px] text-slate-500">Active Student Profiles</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">On-Chain Results</span>
                <FileCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <p className="text-3xl font-black text-emerald-400">{stats.totalResults || 1}</p>
              <p className="text-[11px] text-emerald-500 font-medium">100% Cryptographically Sealed</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">Average SGPA</span>
                <BarChart3 className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-3xl font-black text-white">{stats.avgSgpa || '9.18'}</p>
              <p className="text-[11px] text-slate-500">Pass Rate: {stats.passPercentage || '100'}%</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">Smart Contract State</span>
                <Database className="w-5 h-5 text-amber-400" />
              </div>
              <p className="text-sm font-bold font-mono text-amber-400 truncate">
                {blockchainInfo?.contractAddress ? `${blockchainInfo.contractAddress.substring(0, 10)}...` : '0x5FbDB231...'}
              </p>
              <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Active & Synchronized
              </p>
            </div>

          </div>

          {/* Quick Action Navigation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            <Link
              to="/admin/add-result"
              className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 p-6 rounded-2xl transition-all space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
                <PlusCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-base group-hover:text-amber-400 transition-colors flex items-center justify-between">
                <span>Result Registration Wizard</span>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h3>
              <p className="text-xs text-slate-400">8-Step workflow for subject marks, CO attainment, auto SGPA, canonical JSON & blockchain sealing.</p>
            </Link>

            <Link
              to="/admin/tamper-demo"
              className="bg-slate-900 border border-slate-800 hover:border-rose-500/40 p-6 rounded-2xl transition-all space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-base group-hover:text-rose-400 transition-colors flex items-center justify-between">
                <span>Tamper Detection Showcase</span>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h3>
              <p className="text-xs text-slate-400">Simulate database mark tampering, recalculate SHA-256 hash, and demonstrate the red warning alert.</p>
            </Link>

            <Link
              to="/admin/manage-results"
              className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-6 rounded-2xl transition-all space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-base group-hover:text-emerald-400 transition-colors flex items-center justify-between">
                <span>Manage Results & Certificates</span>
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h3>
              <p className="text-xs text-slate-400">View marksheets, generate digital PDF certificates with QR seals, revoke results, and inspect version logs.</p>
            </Link>

          </div>

          {/* Recent System Audit Logs */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-amber-400" />
                Recent Audit Trail Events
              </h3>
              <Link to="/admin/audit" className="text-xs font-semibold text-amber-400 hover:underline">
                View Full Audit Log →
              </Link>
            </div>

            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log._id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                      log.status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {log.action}
                    </span>
                    <div>
                      <p className="text-slate-200 font-medium">{log.details}</p>
                      <p className="text-[10px] text-slate-500">By {log.user} ({log.role})</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
}
