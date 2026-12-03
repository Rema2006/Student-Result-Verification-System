import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Search, QrCode, Lock, Cpu, ArrowRight, CheckCircle2, FileCheck, Layers } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Home() {
  const [searchResultId, setSearchResultId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchResultId.trim()) {
      navigate(`/verify/${searchResultId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 border-b border-slate-900 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-full text-amber-400 text-xs font-semibold mb-8 animate-pulse">
            <Cpu className="w-4 h-4" />
            <span>Solidity Smart Contract Powered & SHA-256 Sealed</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight font-serif text-white max-w-4xl mx-auto leading-tight">
            Secure. Verifiable. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 bg-clip-text text-transparent">
              Tamper-Evident.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto font-light leading-relaxed">
            <strong className="text-white">GM UNIVERSITY</strong> Blockchain-Based Student Examination Result Verification System.
            Empowering academic institutions with immutable, instant cryptographic marksheet validation.
          </p>

          {/* Quick Result Verification Input */}
          <div className="mt-10 max-w-2xl mx-auto">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 bg-slate-900/90 p-2.5 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-xl">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Enter Result ID (e.g. GMU-202526-SEM4-U24E01BS001)"
                  value={searchResultId}
                  onChange={(e) => setSearchResultId(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2 text-sm"
              >
                <QrCode className="w-4 h-4" />
                <span>Verify Now</span>
              </button>
            </form>
            <p className="text-xs text-slate-500 mt-2.5">
              Try demo ID: <button onClick={() => setSearchResultId('GMU-202526-SEM4-U24E01BS001')} className="text-amber-400 underline hover:text-amber-300">GMU-202526-SEM4-U24E01BS001</button>
            </p>
          </div>

          {/* Quick Portal Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/login?role=ADMIN"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-6 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:text-white transition-all flex items-center gap-2"
            >
              <Lock className="w-4 h-4 text-amber-400" /> Admin Login
            </Link>
            <Link
              to="/login?role=STUDENT"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 px-6 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:text-white transition-all flex items-center gap-2"
            >
              <FileCheck className="w-4 h-4 text-emerald-400" /> Student Login
            </Link>
            <Link
              to="/how-it-works"
              className="bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-6 py-3 rounded-xl text-sm font-semibold text-amber-400 transition-all flex items-center gap-2"
            >
              <Cpu className="w-4 h-4" /> How It Works & Simulator
            </Link>
          </div>

        </div>
      </section>

      {/* 3 Major Benefits Section */}
      <section className="py-20 bg-slate-900/60 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-serif text-white">Why Blockchain for Result Verification?</h2>
            <p className="text-slate-400 text-sm mt-2">Core technical advantages over traditional unencrypted portals</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-xl space-y-4 hover:border-amber-500/40 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white">🔐 Secure Result Records</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Full student marksheets are converted to canonical JSON structures and cryptographically hashed with SHA-256. Sensitive details remain private while ensuring 100% data integrity.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-xl space-y-4 hover:border-amber-500/40 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Cpu className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white">⛓ Blockchain Verification</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Solidity smart contract on Ethereum / Hardhat stores immutable result hashes. Any unauthorized database modification instantly triggers a SHA-256 hash mismatch alert.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-xl space-y-4 hover:border-amber-500/40 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <QrCode className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white">📱 QR-Based Verification</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Every generated provisional grade sheet certificate contains an embedded QR code. Employers, universities, and verifiers can scan to verify authenticity in under 2 seconds.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5-Step System Process */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-serif text-white">Verification Workflow</h2>
            <p className="text-slate-400 text-sm mt-2">End-to-end cryptographic lifecycle from result entry to instant verification</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
            {[
              { step: '1', title: 'Result Created', desc: 'Admin inputs subject marks & CO attainment' },
              { step: '2', title: 'SHA-256 Hash', desc: 'Canonical JSON is deterministically hashed' },
              { step: '3', title: 'Smart Contract', desc: 'Hash registered on Solidity blockchain' },
              { step: '4', title: 'QR Certificate', desc: 'PDF certificate generated with QR seal' },
              { step: '5', title: 'Instant Proof', desc: 'Public verification matches DB & chain hash' }
            ].map((st, i) => (
              <div key={st.step} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-3 relative">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black text-lg mx-auto flex items-center justify-center shadow-lg shadow-amber-500/20">
                  {st.step}
                </div>
                <h4 className="font-bold text-white text-base">{st.title}</h4>
                <p className="text-xs text-slate-400">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
