import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  FileCheck, 
  ShieldAlert, 
  UserPlus, 
  Database, 
  BarChart3, 
  History, 
  QrCode, 
  LogOut,
  Award,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/add-result', label: 'Add Result (Wizard)', icon: PlusCircle },
    { to: '/admin/manage-results', label: 'Manage Results', icon: FileCheck },
    { to: '/admin/tamper-demo', label: 'Tamper Detection Demo', icon: ShieldAlert, highlight: true },
    { to: '/admin/students', label: 'Students Directory', icon: UserPlus },
    { to: '/admin/blockchain', label: 'Blockchain Records', icon: Database },
    { to: '/admin/analytics', label: 'Result Analytics', icon: BarChart3 },
    { to: '/admin/audit', label: 'Audit Trail', icon: History },
    { to: '/verify', label: 'Public Verification', icon: QrCode }
  ];

  const studentLinks = [
    { to: '/student', label: 'My Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/results', label: 'My Examination Results', icon: Award },
    { to: '/verify', label: 'Verify Result & QR', icon: QrCode }
  ];

  const links = user?.role === 'ADMIN' ? adminLinks : studentLinks;

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between p-4 min-h-[calc(100vh-5rem)]">
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-3">
            {user?.role === 'ADMIN' ? 'UNIVERSITY ADMIN MENU' : 'STUDENT ACADEMIC MENU'}
          </p>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? link.highlight
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold'
                        : link.highlight
                          ? 'text-rose-400 hover:bg-rose-500/10'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* GM University Badge */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 text-center">
          <Layers className="w-6 h-6 text-amber-400 mx-auto mb-1.5" />
          <p className="text-xs font-semibold text-white">GM UNIVERSITY</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Davangere, Karnataka</p>
          <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-center space-x-1.5 text-[10px] text-emerald-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Blockchain Node 1337</span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
