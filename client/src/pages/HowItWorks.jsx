import React, { useState } from 'react';
import { Cpu, ArrowRight, ShieldCheck, RefreshCw, AlertTriangle, CheckCircle2, Lock, Layers } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function HowItWorks() {
  const [demoMark, setDemoMark] = useState(88);
  const [isTampered, setIsTampered] = useState(false);

  // Original canonical parameters
  const originalMark = 88;
  const originalHash = "0x8f4b9a2c1e7d3f5a6b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a";
  
  // Calculate simulated hash based on mark change
  const currentMark = demoMark;
  const currentHash = isTampered 
    ? "0x3e1d9a7f2b4c6e8d0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3" 
    : originalHash;

  const toggleTamper = () => {
    if (isTampered) {
      setDemoMark(88);
      setIsTampered(false);
    } else {
      setDemoMark(98);
      setIsTampered(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-amber-400 text-xs font-semibold">
            <Cpu className="w-4 h-4" />
            <span>Interactive Educational Sandbox</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-serif text-white">How Blockchain Secures Your Result</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Understand how GM University uses SHA-256 canonical hashing and Solidity smart contracts on Ethereum to guarantee 100% tamper-evident marksheet verification.
          </p>
        </div>

        {/* Workflow Pipeline Diagrams */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-8">
          <h3 className="text-xl font-bold text-white text-center">Cryptographic Security Lifecycle</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto font-bold text-lg">
                1
              </div>
              <h4 className="font-bold text-white text-sm">Student Marksheet</h4>
              <p className="text-xs text-slate-400">Admin registers marks & CO-wise marks for subjects in database.</p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto font-bold text-lg">
                2
              </div>
              <h4 className="font-bold text-white text-sm">Canonical JSON</h4>
              <p className="text-xs text-slate-400">Result fields are sorted deterministically into canonical JSON format.</p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto font-bold text-lg">
                3
              </div>
              <h4 className="font-bold text-white text-sm">SHA-256 Hash</h4>
              <p className="text-xs text-slate-400">SHA-256 algorithm calculates a unique 64-character hash digest.</p>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto font-bold text-lg">
                4
              </div>
              <h4 className="font-bold text-white text-sm">Smart Contract</h4>
              <p className="text-xs text-slate-400">Solidity contract registers hash immutably on blockchain node.</p>
            </div>

          </div>
        </div>

        {/* Interactive Tamper Detection Sandbox */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-amber-400" />
                Live Tamper Detection Simulator
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Modify the student mark below to observe instant SHA-256 recalculation and blockchain mismatch detection
              </p>
            </div>

            <button
              onClick={toggleTamper}
              className={`px-6 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg ${
                isTampered
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
                  : 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
              }`}
            >
              {isTampered ? <RefreshCw className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{isTampered ? 'Restore Original Mark' : 'Simulate Database Tampering'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Subject Mark Box */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400">UE24CS2401 AI & ML</span>
                <span className="text-[10px] bg-slate-900 px-2 py-1 rounded text-slate-400">Database Record</span>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">SEE Marks (Max 100):</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={demoMark}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDemoMark(val);
                      setIsTampered(val !== 88);
                    }}
                    className={`text-2xl font-bold font-mono px-4 py-2 bg-slate-900 border rounded-xl w-32 focus:outline-none ${
                      isTampered ? 'border-rose-500 text-rose-400' : 'border-slate-800 text-emerald-400'
                    }`}
                  />
                  {isTampered && <span className="text-xs font-bold text-rose-400">← Mark Modified (+10)!</span>}
                </div>
              </div>
            </div>

            {/* Verification Status Output */}
            <div className={`p-6 rounded-2xl border flex flex-col justify-between space-y-4 ${
              isTampered
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
            }`}>
              <div className="flex items-center space-x-3">
                {isTampered ? <AlertTriangle className="w-8 h-8 text-rose-400" /> : <CheckCircle2 className="w-8 h-8 text-emerald-400" />}
                <div>
                  <h4 className="font-extrabold text-lg text-white">
                    {isTampered ? '❌ HASH MISMATCH DETECTED' : '✓ HASH MATCH VERIFIED'}
                  </h4>
                  <p className="text-xs mt-0.5">
                    {isTampered ? 'Result integrity failed! Database hash differs from blockchain record.' : 'Result is 100% authentic and unmodified.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div>
                  <span className="text-slate-400 font-sans block text-[10px]">Blockchain On-Chain Hash:</span>
                  <p className="text-emerald-400 break-all">{originalHash}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-sans block text-[10px]">Computed Current Hash:</span>
                  <p className={`break-all ${isTampered ? 'text-rose-400 font-bold' : 'text-emerald-400'}`}>{currentHash}</p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
