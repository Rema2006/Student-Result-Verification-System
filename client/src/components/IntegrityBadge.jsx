import React from 'react';
import { ShieldCheck, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export default function IntegrityBadge({ isAuthentic, isRevoked, score = 100, checklist = {} }) {
  const items = [
    { key: 'databaseRecordExists', label: 'Database Record Verified', ok: checklist.databaseRecordExists !== false },
    { key: 'hashMatch', label: 'SHA-256 Hash Match', ok: checklist.hashMatch !== false },
    { key: 'blockchainRecordVerified', label: 'Blockchain Smart Contract Match', ok: checklist.blockchainRecordVerified !== false },
    { key: 'issuerAuthenticated', label: 'University Issuer Wallet Authenticated', ok: checklist.issuerAuthenticated !== false },
    { key: 'certificateSignatureValid', label: 'Certificate Signature & Status Active', ok: !isRevoked }
  ];

  return (
    <div className={`rounded-2xl p-6 border ${
      isRevoked
        ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
        : isAuthentic
          ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
          : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
    } shadow-2xl backdrop-blur-md`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5">
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-xl ${
            isRevoked
              ? 'bg-amber-500/20 text-amber-400'
              : isAuthentic
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-rose-500/20 text-rose-400'
          }`}>
            {isRevoked ? <AlertTriangle className="w-8 h-8" /> : (isAuthentic ? <ShieldCheck className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />)}
          </div>
          <div>
            <h3 className="font-extrabold text-xl tracking-tight text-white">
              {isRevoked ? 'RESULT REVOKED' : (isAuthentic ? 'AUTHENTIC RESULT' : 'RESULT INTEGRITY FAILED')}
            </h3>
            <p className="text-xs text-slate-300 font-medium">
              {isRevoked
                ? 'This result certificate has been officially revoked by University Administration'
                : (isAuthentic
                  ? 'Cryptographically verified with SHA-256 and immutable Solidity Smart Contract'
                  : 'Database mark modification or SHA-256 hash mismatch detected')}
            </p>
          </div>
        </div>

        {/* Score indicator */}
        <div className="text-center sm:text-right bg-slate-900/80 px-4 py-2.5 rounded-xl border border-slate-800 min-w-[140px]">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">INTEGRITY INDICATOR</p>
          <p className={`text-2xl font-black ${isRevoked ? 'text-amber-400' : (isAuthentic ? 'text-emerald-400' : 'text-rose-400')}`}>
            {score}% VERIFIED
          </p>
        </div>
      </div>

      {/* Checklist items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.key} className="flex items-center space-x-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
            {item.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            )}
            <span className={`text-xs font-medium ${item.ok ? 'text-slate-200' : 'text-rose-300 font-semibold'}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
