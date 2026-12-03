import React, { useState, useEffect } from 'react';
import { Database, Cpu, Search, ExternalLink, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';

export default function AdminBlockchainExplorer() {
  const [records, setRecords] = useState([]);
  const [info, setInfo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/blockchain/records')
      .then(r => r.json())
      .then(data => setRecords(data));

    fetch('/api/blockchain/info')
      .then(r => r.json())
      .then(data => setInfo(data));
  }, []);

  const filtered = records.filter(r => 
    r.resultId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.transactionHash.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-amber-400 text-xs font-semibold mb-2">
                <Cpu className="w-3.5 h-3.5" />
                <span>On-Chain Contract Registry</span>
              </div>
              <h1 className="text-3xl font-extrabold font-serif text-white">Blockchain Explorer</h1>
              <p className="text-xs text-slate-400 mt-1">Immutable ledger records registered on GM University Solidity Smart Contract</p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Tx Hash, Result ID, USN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Network Header */}
          {info && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 text-xs">
              <div>
                <span className="text-slate-500">Contract Address:</span>
                <p className="font-mono text-amber-400 font-bold truncate mt-0.5">{info.contractAddress}</p>
              </div>
              <div>
                <span className="text-slate-500">Network & Chain:</span>
                <p className="text-white font-bold mt-0.5">{info.network}</p>
              </div>
              <div>
                <span className="text-slate-500">Admin Wallet Signer:</span>
                <p className="font-mono text-slate-300 text-[11px] truncate mt-0.5">{info.adminWallet}</p>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Result ID / USN</th>
                    <th className="px-4 py-3">Transaction Hash</th>
                    <th className="px-4 py-3 text-center">Block</th>
                    <th className="px-4 py-3">SHA-256 Result Hash</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40 font-mono text-[11px]">
                  {filtered.map((r) => (
                    <tr key={r.resultId} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-sans">
                        <p className="font-bold text-amber-400 font-mono">{r.resultId}</p>
                        <p className="text-[10px] text-slate-400">USN: {r.usn}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <span className="truncate max-w-[160px] block text-emerald-400">{r.transactionHash}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-white">#{r.blockNumber || 1042}</td>
                      <td className="px-4 py-3 text-slate-400">
                        <span className="truncate max-w-[160px] block">{r.resultHash}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-sans">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'REVOKED' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 font-sans text-[10px]">
                        {new Date(r.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
}
