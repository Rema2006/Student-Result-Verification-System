import React from 'react';
import { ShieldCheck, Cpu } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-8 mt-auto text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center space-x-3">
          <ShieldCheck className="w-5 h-5 text-amber-400" />
          <div>
            <p className="font-semibold text-slate-200">GM UNIVERSITY – Davangere, Karnataka</p>
            <p className="text-slate-500">Blockchain-Based Student Examination Result Verification Portal</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-full border border-slate-800 text-[11px]">
          <Cpu className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Solidity Smart Contract (Ethers.js / Hardhat Node)</span>
        </div>

        <p className="text-slate-500 text-center md:text-right">
          &copy; {new Date().getFullYear()} GM University Examination Department. All rights reserved.
        </p>

      </div>
    </footer>
  );
}
