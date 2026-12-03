import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, User, KeyRound, QrCode, Cpu, LayoutDashboard, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-50 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <Link to="/" className="flex items-center space-x-4 group">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 p-0.5 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xl tracking-tight text-white font-serif">GM UNIVERSITY</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Davangere
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium tracking-wide flex items-center gap-1.5">
              <Cpu className="w-3 h-3 text-emerald-400" /> Blockchain Examination Result Verification System
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link to="/" className="text-slate-300 hover:text-amber-400 text-sm font-medium transition-colors">
            Home
          </Link>
          <Link to="/verify" className="text-slate-300 hover:text-amber-400 text-sm font-medium transition-colors flex items-center gap-1.5">
            <QrCode className="w-4 h-4 text-amber-400" /> Verify Result
          </Link>
          <Link to="/how-it-works" className="text-slate-300 hover:text-amber-400 text-sm font-medium transition-colors flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-emerald-400" /> How It Works
          </Link>

          {user && user.role === 'ADMIN' && (
            <Link to="/admin" className="text-amber-400 hover:text-amber-300 text-sm font-semibold transition-colors flex items-center gap-1.5 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
              <LayoutDashboard className="w-4 h-4" /> Admin Portal
            </Link>
          )}

          {user && user.role === 'STUDENT' && (
            <Link to="/student" className="text-amber-400 hover:text-amber-300 text-sm font-semibold transition-colors flex items-center gap-1.5 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
              <Award className="w-4 h-4" /> Student Portal
            </Link>
          )}
        </nav>

        {/* Action Buttons / User Menu */}
        <div className="flex items-center space-x-3">
          {user ? (
            <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-xl p-1.5 px-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs">
                {user.name ? user.name.charAt(0) : 'U'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-white leading-none">{user.name}</p>
                <p className="text-[10px] text-amber-400 font-medium leading-tight mt-0.5">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-semibold px-4 py-2 rounded-xl shadow-lg shadow-amber-500/20 transition-all text-sm"
            >
              <KeyRound className="w-4 h-4" />
              <span>Portal Login</span>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}
