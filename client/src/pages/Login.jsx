import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, User, KeyRound, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Login() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'ADMIN';
  
  const [role, setRole] = useState(initialRole);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialRole) setRole(initialRole);
  }, [initialRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      login(data.token, data.user);

      if (data.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setRole('ADMIN');
    setUsername('admin');
    setPassword('admin123');
  };

  const fillDemoStudent = () => {
    setRole('STUDENT');
    setUsername('U24E01BS001');
    setPassword('student123');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-8 space-y-6">
          
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold font-serif text-white">GM UNIVERSITY</h2>
            <p className="text-xs text-slate-400">Examination Portal Authentication</p>
          </div>

          {/* Role selector tabs */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => { setRole('ADMIN'); setUsername(''); setPassword(''); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                role === 'ADMIN'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              UNIVERSITY ADMIN
            </button>
            <button
              type="button"
              onClick={() => { setRole('STUDENT'); setUsername(''); setPassword(''); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                role === 'STUDENT'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              STUDENT LOGIN
            </button>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {role === 'ADMIN' ? 'Admin Username' : 'Student USN'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder={role === 'ADMIN' ? 'admin' : 'U24E01BS001'}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold py-3.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all text-sm flex items-center justify-center space-x-2"
            >
              <span>{loading ? 'Authenticating...' : `Sign In as ${role}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Fill Buttons */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider text-center">Quick Demo Login Credentials</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={fillDemoAdmin}
                className="text-[11px] font-semibold bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2 rounded-xl text-amber-400 transition-colors text-center"
              >
                Demo Admin <br />
                <span className="text-[10px] text-slate-400 font-mono">(admin / admin123)</span>
              </button>
              <button
                onClick={fillDemoStudent}
                className="text-[11px] font-semibold bg-slate-950 hover:bg-slate-800 border border-slate-800 p-2 rounded-xl text-emerald-400 transition-colors text-center"
              >
                Demo Student <br />
                <span className="text-[10px] text-slate-400 font-mono">(U24E01BS001 / student123)</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}
