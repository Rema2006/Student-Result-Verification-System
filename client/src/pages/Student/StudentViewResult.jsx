import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Printer, 
  QrCode, 
  Cpu, 
  CheckCircle2, 
  ArrowLeft, 
  Copy, 
  Check, 
  ExternalLink,
  ChevronDown,
  Wifi,
  Globe,
  Settings
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import IntegrityBadge from '../../components/IntegrityBadge';
import CoAttainmentChart from '../../components/CoAttainmentChart';
import { useAuth } from '../../context/AuthContext';

export default function StudentViewResult() {
  const { resultId: paramId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Determine initial target ID: URL param, logged-in user's USN, or default Ananya M
  const defaultTarget = paramId || (user?.usn ? `GMU-202526-SEM4-${user.usn}` : 'GMU-202526-SEM4-U24E01BS001');

  const [targetId, setTargetId] = useState(defaultTarget);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [hostMode, setHostMode] = useState(() => localStorage.getItem('gmu_qr_host_mode') || 'wifi');
  const [customHost, setCustomHost] = useState(() => localStorage.getItem('gmu_qr_custom_host') || '');
  const [showHostSettings, setShowHostSettings] = useState(false);

  // Fetch network info to get local LAN IP (e.g. 10.174.96.173) for mobile phone scanning
  useEffect(() => {
    fetch('/api/network-info')
      .then(r => r.json())
      .then(info => setNetworkInfo(info))
      .catch(() => {});

    fetch('/api/results/students')
      .then(r => r.json())
      .then(list => {
        if (Array.isArray(list)) {
          const sorted = [...list].sort((a, b) => a.usn.localeCompare(b.usn));
          setAllStudents(sorted);
        }
      })
      .catch(() => {});
  }, []);

  // Update targetId if URL param changes
  useEffect(() => {
    if (paramId) {
      setTargetId(paramId);
    }
  }, [paramId]);

  // Fetch the result record
  useEffect(() => {
    if (!targetId) return;
    setLoading(true);
    setError(null);

    fetch(`/api/verify/${targetId.trim()}`)
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok && !json.resultId) {
          throw new Error(json.error || 'Result record not found');
        }
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setData(null);
        setLoading(false);
      });
  }, [targetId]);

  const handlePrintCertificate = () => {
    window.print();
  };

  // Determine the verified URL for the QR code:
  const getQrVerificationUrl = () => {
    if (!data?.resultId) return '';
    const cleanId = encodeURIComponent(data.resultId);

    if (hostMode === 'custom' && customHost.trim()) {
      return `${customHost.trim().replace(/\/+$/, '')}/verify/${cleanId}`;
    }

    if (hostMode === 'localhost') {
      return `${window.location.origin}/verify/${cleanId}`;
    }

    // Default 'wifi' mode: use detected Wi-Fi IP so phones on same network open immediately
    if (networkInfo?.clientBaseUrl) {
      return `${networkInfo.clientBaseUrl}/verify/${cleanId}`;
    }
    if (networkInfo?.localIp && networkInfo.localIp !== '127.0.0.1') {
      return `http://${networkInfo.localIp}:5173/verify/${cleanId}`;
    }
    return `${window.location.origin}/verify/${cleanId}`;
  };

  const qrUrl = getQrVerificationUrl();

  const handleCopyLink = () => {
    if (!qrUrl) return;
    navigator.clipboard.writeText(qrUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleHostModeChange = (mode) => {
    setHostMode(mode);
    localStorage.setItem('gmu_qr_host_mode', mode);
  };

  const handleCustomHostSave = (val) => {
    setCustomHost(val);
    localStorage.setItem('gmu_qr_custom_host', val);
  };

  const handleStudentSelect = (e) => {
    const selectedUsn = e.target.value;
    if (selectedUsn) {
      const newResultId = `GMU-202526-SEM4-${selectedUsn}`;
      setTargetId(newResultId);
      navigate(`/student/results/${newResultId}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <div className="no-print">
        <Navbar />
      </div>

      <div className="flex-1 flex">
        <div className="no-print">
          <Sidebar />
        </div>

        <main className="flex-1 p-4 sm:p-8 space-y-8 max-w-5xl mx-auto">
          
          {/* Action Bar & Student Selector */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <Link to="/student" className="text-xs text-amber-400 hover:underline flex items-center gap-1 font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back to Dashboard
              </Link>
              
              {/* Student Switcher Dropdown */}
              {allStudents.length > 0 && (
                <div className="flex items-center space-x-2 pl-4 border-l border-slate-800">
                  <span className="text-[11px] text-slate-400 font-medium">Select Student:</span>
                  <select
                    value={data?.usn || ''}
                    onChange={handleStudentSelect}
                    className="bg-slate-900 border border-slate-700 text-amber-400 font-mono text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                  >
                    {allStudents.map(s => (
                      <option key={s.usn} value={s.usn}>
                        {s.usn} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleCopyLink}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow"
                title="Copy Mobile Verification URL"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                <span>{copied ? 'Copied Link!' : 'Copy Verify URL'}</span>
              </button>

              <button
                onClick={handlePrintCertificate}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Download PDF</span>
              </button>
            </div>
          </div>

          {loading && (
            <div className="p-12 text-center text-slate-400 text-sm">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              Loading provisional result & verifying cryptographic blockchain proof...
            </div>
          )}

          {error && (
            <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm font-bold text-rose-300">Could not retrieve result</p>
              <p className="text-xs text-rose-400">{error}</p>
            </div>
          )}

          {data && (
            <>
              {/* Integrity Badge Banner */}
              <div className="no-print">
                <IntegrityBadge
                  isAuthentic={data.isAuthentic}
                  isRevoked={data.isRevoked}
                  score={data.integrityScore}
                  checklist={data.integrityChecklist}
                />
              </div>

              {/* PRINTABLE DIGITAL RESULT CERTIFICATE CARD */}
              <div className="certificate-box bg-white text-slate-900 rounded-3xl p-8 sm:p-10 shadow-2xl border-4 border-slate-900 space-y-8">
                
                {/* Certificate Header */}
                <div className="text-center space-y-2 border-b-2 border-slate-900 pb-6">
                  <div className="flex items-center justify-center space-x-3 mb-2">
                    <ShieldCheck className="w-10 h-10 text-amber-600" />
                    <h1 className="text-3xl font-black font-serif tracking-tight text-slate-900">GM UNIVERSITY</h1>
                  </div>
                  <p className="text-xs font-bold text-slate-600 tracking-wider">DAVANGERE, KARNATAKA - 577006</p>
                  <div className="inline-block bg-slate-900 text-amber-400 font-bold px-6 py-1.5 rounded-full text-xs tracking-widest mt-2 uppercase">
                    PROVISIONAL GRADE SHEET
                  </div>
                </div>

                {/* Student Metadata Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-sans">
                  <div>
                    <span className="text-slate-500 font-semibold block text-[10px] uppercase">Student Name:</span>
                    <p className="font-extrabold text-slate-900 text-sm">{data.studentName}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block text-[10px] uppercase">USN:</span>
                    <p className="font-bold text-slate-900 font-mono text-sm">{data.usn}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block text-[10px] uppercase">Program & Branch:</span>
                    <p className="font-bold text-slate-900">{data.program} - {data.branch}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold block text-[10px] uppercase">Semester & Exam:</span>
                    <p className="font-bold text-slate-900">Semester {data.semester} ({data.examination})</p>
                  </div>
                </div>

                {/* Subject Marks Table */}
                <div className="overflow-x-auto border-2 border-slate-900 rounded-xl">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-slate-900 text-white font-bold uppercase text-[10px]">
                      <tr>
                        <th className="px-3 py-2.5">Sl</th>
                        <th className="px-3 py-2.5">Code</th>
                        <th className="px-3 py-2.5">Subject Name</th>
                        <th className="px-3 py-2.5 text-center">Credits</th>
                        <th className="px-3 py-2.5 text-center">Internal</th>
                        <th className="px-3 py-2.5 text-center">SEE</th>
                        <th className="px-3 py-2.5 text-center">Total</th>
                        <th className="px-3 py-2.5 text-center">Grade</th>
                        <th className="px-3 py-2.5 text-center">Grade Point</th>
                        <th className="px-3 py-2.5 text-center">Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data.subjects.map((sub) => (
                        <tr key={sub.subjectCode} className="hover:bg-slate-50">
                          <td className="px-3 py-2 text-slate-500 font-mono">{sub.slNo}</td>
                          <td className="px-3 py-2 font-mono font-bold text-slate-900">{sub.subjectCode}</td>
                          <td className="px-3 py-2 font-semibold text-slate-800">{sub.subjectName}</td>
                          <td className="px-3 py-2 text-center font-bold">{sub.credits}</td>
                          <td className="px-3 py-2 text-center">{sub.internalMarks}</td>
                          <td className="px-3 py-2 text-center">{sub.seeMarks}</td>
                          <td className="px-3 py-2 text-center font-bold text-slate-900">{sub.totalMarks} / {sub.maxMarks}</td>
                          <td className="px-3 py-2 text-center font-black text-amber-600">{sub.grade}</td>
                          <td className="px-3 py-2 text-center font-bold">{sub.gradePoint}</td>
                          <td className="px-3 py-2 text-center">
                            <span className="font-bold text-emerald-700">{sub.resultStatus}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* SGPA / Credits Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-100 p-4 rounded-xl border border-slate-300 text-center font-sans">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Total Credits</span>
                    <p className="text-xl font-black text-slate-900">{data.summary.totalCredits}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Semester SGPA</span>
                    <p className="text-xl font-black text-amber-600">{data.summary.SGPA}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Cumulative CGPA</span>
                    <p className="text-xl font-black text-emerald-600">{data.summary.CGPA}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Overall Result</span>
                    <p className="text-xl font-black text-emerald-700">{data.summary.overallResultStatus}</p>
                  </div>
                </div>

                {/* Blockchain Authentication & High-Resolution QR Code Seal */}
                <div className="border-t-2 border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-6 font-sans text-xs">
                  <div className="space-y-1.5 flex-1">
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" /> Digitally Secured with Blockchain Technology
                    </p>
                    <p className="text-[10px] font-mono text-slate-600">Result ID: {data.resultId}</p>
                    <p className="text-[10px] font-mono text-slate-600 truncate max-w-md">SHA-256 Hash: {data.originalBlockchainHash}</p>
                    <p className="text-[10px] font-mono text-slate-600 truncate max-w-md">Tx Hash: {data.blockchainTransactionHash}</p>
                    <p className="text-[10px] text-slate-500 mt-2">Issued By: GM University Examination Department, Davangere</p>
                    
                    {/* Interactive Mobile Scan Host Selector (No-Print) */}
                    <div className="no-print pt-2 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-slate-500 font-semibold flex items-center gap-1">
                          <Wifi className="w-3 h-3 text-emerald-600" /> QR Target:
                        </span>
                        
                        <button
                          type="button"
                          onClick={() => handleHostModeChange('wifi')}
                          className={`px-2 py-0.5 rounded font-mono border text-[9px] transition-colors ${
                            hostMode === 'wifi' 
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-400 font-bold' 
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                          title="Point QR to Wi-Fi IP so phone camera on same Wi-Fi opens it directly"
                        >
                          Wi-Fi ({networkInfo?.localIp || 'LAN'})
                        </button>

                        <button
                          type="button"
                          onClick={() => handleHostModeChange('localhost')}
                          className={`px-2 py-0.5 rounded font-mono border text-[9px] transition-colors ${
                            hostMode === 'localhost' 
                              ? 'bg-amber-100 text-amber-900 border-amber-400 font-bold' 
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                          title="Point QR to localhost (best if testing in browser or web scanner on this machine)"
                        >
                          Localhost
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            handleHostModeChange('custom');
                            setShowHostSettings(!showHostSettings);
                          }}
                          className={`px-2 py-0.5 rounded font-mono border text-[9px] transition-colors flex items-center gap-0.5 ${
                            hostMode === 'custom' 
                              ? 'bg-sky-100 text-sky-900 border-sky-400 font-bold' 
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                          title="Enter custom URL or tunnel for scanning anywhere"
                        >
                          <Globe className="w-2.5 h-2.5" />
                          <span>Custom / Tunnel</span>
                        </button>
                      </div>

                      {showHostSettings && (
                        <div className="p-2 bg-slate-100 border border-slate-300 rounded-lg space-y-1">
                          <label className="block text-[9px] font-bold text-slate-600">Custom Public Verification Base URL:</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={customHost}
                              onChange={(e) => handleCustomHostSave(e.target.value)}
                              placeholder="e.g. https://your-tunnel.loca.lt"
                              className="px-2 py-1 text-[10px] font-mono border border-slate-300 rounded bg-white flex-1 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowHostSettings(false)}
                              className="px-2 py-1 text-[9px] bg-slate-800 text-white rounded font-bold"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}

                      <p className="text-[9px] text-slate-500 font-mono truncate max-w-sm">
                        Scans to: <span className="text-slate-800 font-semibold">{qrUrl}</span>
                      </p>
                    </div>
                  </div>

                  {/* QR Seal with Local High-Resolution SVG (Offline & Mobile Compatible) */}
                  <div className="text-center space-y-1.5 bg-slate-50 p-3 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col items-center">
                    <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-inner">
                      <QRCodeSVG
                        value={qrUrl}
                        size={120}
                        level="M"
                        includeMargin={true}
                        fgColor="#0f172a"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-extrabold text-slate-800 uppercase tracking-wider">Scan to Verify</p>
                      <div className="flex items-center justify-center gap-2 no-print">
                        <Link
                          to={`/verify/${data.resultId}`}
                          target="_blank"
                          className="text-[9px] text-amber-700 hover:underline flex items-center gap-0.5"
                          title="Open verification page in new tab"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                        <span className="text-slate-300 text-[9px]">|</span>
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="text-[9px] text-slate-600 hover:text-slate-900 hover:underline flex items-center gap-0.5"
                        >
                          {copied ? <span>Copied!</span> : <span>Copy Link</span>}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <footer className="text-center text-[10px] text-slate-400 pt-2 border-t border-slate-200">
                  This is a digitally generated provisional marksheet verified via Solidity Smart Contract. No manual signature required.
                </footer>

              </div>

              {/* CO Attainment Breakdown */}
              <div className="no-print">
                <CoAttainmentChart coSummary={{
                  co1Avg: 87, co2Avg: 89, co3Avg: 84, co4Avg: 91, co5Avg: 88, overallAttainment: 87.8
                }} />
              </div>
            </>
          )}

        </main>
      </div>

      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
}
