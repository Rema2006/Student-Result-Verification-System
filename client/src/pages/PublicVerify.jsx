import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Cpu, 
  Database, 
  Award, 
  ExternalLink, 
  RefreshCw,
  Camera,
  Upload,
  X,
  ScanLine,
  Check
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import IntegrityBadge from '../components/IntegrityBadge';

export default function PublicVerify() {
  const { resultId: urlResultId } = useParams();
  const [inputResultId, setInputResultId] = useState(urlResultId || 'GMU-202526-SEM4-U24E01BS001');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [studentsList, setStudentsList] = useState([]);

  // QR Scanner modal state
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedCameraIndex, setSelectedCameraIndex] = useState(0);
  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);

  const navigate = useNavigate();

  // Helper to extract clean Result ID / USN from any scanned URL, JSON or raw string
  const cleanScannedId = (raw) => {
    if (!raw) return '';
    let val = raw.trim();

    // 1. Try parsing JSON format
    try {
      const parsed = JSON.parse(val);
      if (parsed.resultId) return parsed.resultId.trim();
      if (parsed.id) return parsed.id.trim();
      if (parsed.usn) return parsed.usn.trim();
    } catch (e) {}

    // 2. Try URL with /verify/
    if (val.includes('/verify/')) {
      const parts = val.split('/verify/')[1].split(/[?#]/)[0];
      val = decodeURIComponent(parts).replace(/\/+$/, '');
    } else if (val.includes('/verify?')) {
      try {
        const urlObj = new URL(val);
        const qId = urlObj.searchParams.get('id') || urlObj.searchParams.get('resultId') || urlObj.searchParams.get('usn');
        if (qId) val = qId.trim();
      } catch (e) {}
    }

    // Strip wrapping quotes and trailing slashes
    val = val.replace(/^["']|["']$/g, '').replace(/\/+$/, '').trim();
    return val;
  };

  const fetchVerification = async (idToVerify) => {
    const cleanId = cleanScannedId(idToVerify);
    if (!cleanId) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/verify/${encodeURIComponent(cleanId)}`);
      const json = await res.json();

      if (!res.ok && !json.resultId) {
        throw new Error(json.error || `Result record not found for "${cleanId}"`);
      }

      setData(json);
      setInputResultId(json.resultId || cleanId);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load student list for quick-verification pills, always sorted by USN
    fetch('/api/results/students')
      .then(r => r.json())
      .then(list => {
        if (Array.isArray(list)) {
          const sorted = [...list].sort((a, b) => a.usn.localeCompare(b.usn));
          setStudentsList(sorted);
        }
      })
      .catch(() => {});

    if (urlResultId) {
      fetchVerification(urlResultId);
    } else {
      fetchVerification('GMU-202526-SEM4-U24E01BS001');
    }
  }, [urlResultId]);

  // Support clipboard paste (Ctrl+V) of QR screenshots anywhere on the page
  useEffect(() => {
    const handlePaste = async (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            try {
              const html5QrCode = new Html5Qrcode('qr-file-dummy');
              const decodedText = await html5QrCode.scanFile(file, true);
              try { html5QrCode.clear(); } catch (e) {}
              const extracted = cleanScannedId(decodedText);
              if (extracted) {
                setShowScannerModal(false);
                setInputResultId(extracted);
                navigate(`/verify/${extracted}`);
                fetchVerification(extracted);
              }
            } catch (err) {
              setScannerError('Pasted image did not contain a readable QR code.');
            }
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleanId = cleanScannedId(inputResultId);
    if (cleanId) {
      navigate(`/verify/${cleanId}`);
      fetchVerification(cleanId);
    }
  };

  const handleSelectStudentPill = (studentUsn) => {
    const id = `GMU-202526-SEM4-${studentUsn}`;
    setInputResultId(id);
    navigate(`/verify/${id}`);
    fetchVerification(id);
  };

  // Camera QR Scanner control with fallback for desktop webcams & mobile rear cameras
  const startCameraScan = async () => {
    setScannerError('');
    setCameraActive(true);
    
    setTimeout(async () => {
      try {
        if (scannerRef.current) {
          try {
            await scannerRef.current.stop();
            scannerRef.current.clear();
          } catch (e) {}
          scannerRef.current = null;
        }

        const qr = new Html5Qrcode('qr-camera-viewport');
        scannerRef.current = qr;

        const onScanSuccess = (decodedText) => {
          const extracted = cleanScannedId(decodedText);
          stopCameraScan();
          setShowScannerModal(false);
          if (extracted) {
            setInputResultId(extracted);
            navigate(`/verify/${extracted}`);
            fetchVerification(extracted);
          }
        };

        let cameras = [];
        try {
          cameras = await Html5Qrcode.getCameras();
          if (cameras && cameras.length > 0) {
            setAvailableCameras(cameras);
          }
        } catch (e) {
          console.log('Camera enumeration fallback:', e);
        }

        if (cameras && cameras.length > 0) {
          // If a rear/back camera is present, use it first; otherwise use the primary webcam
          const backIdx = cameras.findIndex(c => 
            c.label.toLowerCase().includes('back') || 
            c.label.toLowerCase().includes('environment') ||
            c.label.toLowerCase().includes('rear')
          );
          const activeIdx = backIdx !== -1 ? backIdx : 0;
          setSelectedCameraIndex(activeIdx);
          await qr.start(
            cameras[activeIdx].id,
            { fps: 10, qrbox: { width: 250, height: 250 } },
            onScanSuccess,
            () => {}
          );
        } else {
          // Fallback to constraints with automatic environment -> user fallback
          try {
            await qr.start(
              { facingMode: 'environment' },
              { fps: 10, qrbox: { width: 250, height: 250 } },
              onScanSuccess,
              () => {}
            );
          } catch (envErr) {
            await qr.start(
              { facingMode: 'user' },
              { fps: 10, qrbox: { width: 250, height: 250 } },
              onScanSuccess,
              () => {}
            );
          }
        }
      } catch (err) {
        setScannerError('Camera access unavailable: ' + (err.message || 'Please enable camera permissions or upload/paste a QR image.'));
        setCameraActive(false);
      }
    }, 180);
  };

  const switchCamera = async () => {
    if (!availableCameras || availableCameras.length <= 1 || !scannerRef.current) return;
    const nextIdx = (selectedCameraIndex + 1) % availableCameras.length;
    setSelectedCameraIndex(nextIdx);
    try {
      await scannerRef.current.stop();
      await scannerRef.current.start(
        availableCameras[nextIdx].id,
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          const extracted = cleanScannedId(decodedText);
          stopCameraScan();
          setShowScannerModal(false);
          if (extracted) {
            setInputResultId(extracted);
            navigate(`/verify/${extracted}`);
            fetchVerification(extracted);
          }
        },
        () => {}
      );
    } catch (e) {
      console.error('Camera switch error:', e);
    }
  };

  const stopCameraScan = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {}
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  const handleCloseScanner = () => {
    stopCameraScan();
    setShowScannerModal(false);
  };

  // QR Code Image File Upload scanning
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScannerError('');
    try {
      const html5QrCode = new Html5Qrcode('qr-file-dummy');
      const decodedText = await html5QrCode.scanFile(file, true);
      try { html5QrCode.clear(); } catch (e) {}

      const extracted = cleanScannedId(decodedText);
      setShowScannerModal(false);
      if (extracted) {
        setInputResultId(extracted);
        navigate(`/verify/${extracted}`);
        fetchVerification(extracted);
      }
    } catch (err) {
      setScannerError('Could not decode QR code from the uploaded image. Please ensure the QR code is clearly visible.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        {/* Verification Header & Search Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-amber-400 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Public Blockchain Verification Portal</span>
            </div>
            <h1 className="text-3xl font-extrabold font-serif text-white">GM UNIVERSITY RESULT VERIFICATION</h1>
            <p className="text-xs text-slate-400 max-w-2xl mx-auto">
              Scan QR code from marksheet or enter Student USN / Result ID to validate authenticity against the GM University Solidity Smart Contract.
            </p>
          </div>

          {/* Action Bar with Search & QR Scanner Trigger */}
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter USN (e.g. U24E01BS001) or Result ID..."
                value={inputResultId}
                onChange={(e) => setInputResultId(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
            
            <button
              type="button"
              onClick={() => { setShowScannerModal(true); startCameraScan(); }}
              className="bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold px-4 py-3.5 rounded-xl border border-amber-500/30 transition-all flex items-center justify-center space-x-2 text-sm shadow"
              title="Scan QR Code with Camera or Upload Image"
            >
              <ScanLine className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Scan QR Code</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2 text-sm"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>{loading ? 'Verifying...' : 'Verify Cryptographic Hash'}</span>
            </button>
          </form>

          {/* Quick Select Student Chips from Image */}
          {studentsList.length > 0 && (
            <div className="pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Quick Select Verified Students ({studentsList.length})
                </span>
                <span className="text-[10px] text-amber-400 font-medium">Click any student to verify instantly</span>
              </div>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
                {studentsList.map(s => {
                  const isSelected = data?.usn === s.usn;
                  return (
                    <button
                      key={s.usn}
                      type="button"
                      onClick={() => handleSelectStudentPill(s.usn)}
                      className={`text-xs px-3 py-1.5 rounded-xl border transition-all font-mono flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500 font-bold shadow'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span>{s.usn}</span>
                      <span className="text-[10px] text-slate-400 font-sans font-normal truncate max-w-[110px]">{s.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* QR Scanner Modal */}
        {showScannerModal && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2 text-amber-400">
                  <ScanLine className="w-5 h-5" />
                  <h3 className="font-bold text-white text-base">QR Code Scanner</h3>
                </div>
                <div className="flex items-center space-x-2">
                  {availableCameras.length > 1 && (
                    <button
                      type="button"
                      onClick={switchCamera}
                      className="text-xs text-amber-400 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1"
                      title="Switch between available cameras"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Switch Camera</span>
                    </button>
                  )}
                  <button
                    onClick={handleCloseScanner}
                    className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Viewport for Camera Scanning */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[260px] flex items-center justify-center">
                <div id="qr-camera-viewport" className="w-full"></div>
                {!cameraActive && (
                  <div className="text-center p-4 space-y-2">
                    <Camera className="w-10 h-10 text-slate-500 mx-auto" />
                    <p className="text-xs text-slate-400">Camera is paused or unavailable</p>
                    <button
                      onClick={startCameraScan}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
                    >
                      Retry Camera
                    </button>
                  </div>
                )}
              </div>

              {scannerError && (
                <div className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-xl text-xs text-rose-300">
                  {scannerError}
                </div>
              )}

              {/* Alternative: Upload QR image file */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <div className="text-[11px] text-slate-400">Or verify from file/screenshot (Ctrl+V):</div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upload QR Image</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div id="qr-file-dummy" style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: '320px', height: '320px', pointerEvents: 'none', opacity: 0 }}></div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-6 text-center space-y-2">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="text-xl font-bold text-white">RESULT NOT FOUND</h3>
            <p className="text-xs text-rose-300">{error}</p>
          </div>
        )}

        {data && (
          <div className="space-y-8">
            
            {/* Integrity Badge Banner */}
            <IntegrityBadge
              isAuthentic={data.isAuthentic}
              isRevoked={data.isRevoked}
              score={data.integrityScore}
              checklist={data.integrityChecklist}
            />

            {/* Cryptographic Hash Side-by-Side Comparison */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-amber-400" />
                Cryptographic Hash & Smart Contract Proof
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                  <p className="text-slate-400 font-sans font-semibold">Immutable Blockchain Hash</p>
                  <p className="text-emerald-400 break-all select-all">{data.originalBlockchainHash}</p>
                </div>

                <div className={`p-4 rounded-xl border space-y-1.5 ${
                  data.originalBlockchainHash === data.currentDatabaseHash
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-rose-950/60 border-rose-500/40'
                }`}>
                  <p className="text-slate-400 font-sans font-semibold">Current Database Recalculated Hash</p>
                  <p className={`break-all select-all ${
                    data.originalBlockchainHash === data.currentDatabaseHash ? 'text-emerald-400' : 'text-rose-400 font-bold'
                  }`}>
                    {data.currentDatabaseHash}
                  </p>
                </div>
              </div>

              {/* Transaction metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  <span className="text-slate-500">Transaction Hash:</span>
                  <p className="text-amber-400 font-mono text-[11px] truncate mt-0.5">{data.blockchainTransactionHash}</p>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  <span className="text-slate-500">Block Number:</span>
                  <p className="text-white font-mono font-bold mt-0.5">#{data.blockchainBlockNumber || 1043}</p>
                </div>
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  <span className="text-slate-500">Issuer Wallet:</span>
                  <p className="text-slate-300 font-mono text-[11px] truncate mt-0.5">{data.issuerWalletAddress}</p>
                </div>
              </div>
            </div>

            {/* Student Information Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">OFFICIAL PROVISIONAL RESULT</span>
                  <h2 className="text-xl font-bold font-serif text-white">{data.studentName}</h2>
                  <p className="text-xs text-slate-400">USN: <strong className="text-white font-mono">{data.usn}</strong></p>
                </div>
                <div className="flex items-center space-x-3 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 text-center">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">SGPA</p>
                    <p className="text-xl font-black text-amber-400">{data.summary.SGPA}</p>
                  </div>
                  <div className="h-6 w-px bg-slate-800"></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">CGPA</p>
                    <p className="text-xl font-black text-emerald-400">{data.summary.CGPA}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Program:</span>
                  <p className="font-semibold text-white">{data.program}</p>
                </div>
                <div>
                  <span className="text-slate-500">Branch:</span>
                  <p className="font-semibold text-white">{data.branch}</p>
                </div>
                <div>
                  <span className="text-slate-500">Semester:</span>
                  <p className="font-semibold text-white">Semester {data.semester}</p>
                </div>
                <div>
                  <span className="text-slate-500">Academic Year:</span>
                  <p className="font-semibold text-white">{data.academicYear}</p>
                </div>
              </div>

              {/* Subject Table */}
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Sl</th>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Subject Name</th>
                      <th className="px-4 py-3 text-center">Credits</th>
                      <th className="px-4 py-3 text-center">Internal</th>
                      <th className="px-4 py-3 text-center">SEE</th>
                      <th className="px-4 py-3 text-center">Total</th>
                      <th className="px-4 py-3 text-center">Grade</th>
                      <th className="px-4 py-3 text-center">Grade Point</th>
                      <th className="px-4 py-3 text-center">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                    {data.subjects.map((sub) => (
                      <tr key={sub.subjectCode} className="hover:bg-slate-800/40">
                        <td className="px-4 py-3 text-slate-400 font-mono">{sub.slNo}</td>
                        <td className="px-4 py-3 font-mono text-amber-400 font-semibold">{sub.subjectCode}</td>
                        <td className="px-4 py-3 font-medium text-white">{sub.subjectName}</td>
                        <td className="px-4 py-3 text-center font-bold">{sub.credits}</td>
                        <td className="px-4 py-3 text-center">{sub.internalMarks}</td>
                        <td className="px-4 py-3 text-center">{sub.seeMarks}</td>
                        <td className="px-4 py-3 text-center font-bold text-white">{sub.totalMarks} / {sub.maxMarks}</td>
                        <td className="px-4 py-3 text-center font-black text-amber-400">{sub.grade}</td>
                        <td className="px-4 py-3 text-center font-bold">{sub.gradePoint}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            sub.resultStatus === 'PASS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                          }`}>
                            {sub.resultStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
