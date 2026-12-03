import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserPlus, Search, CheckCircle2, Award, QrCode } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [usn, setUsn] = useState('');
  const [name, setName] = useState('');
  const [program, setProgram] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Science and Business Systems');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { token } = useAuth();

  const fetchStudents = () => {
    fetch('/api/results/students')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          const sorted = [...data].sort((a, b) => a.usn.localeCompare(b.usn));
          setStudents(sorted);
        }
      });
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/results/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ usn, name, program, branch, email, phone })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register student');

      setShowAddModal(false);
      setUsn(''); setName(''); setEmail(''); setPhone('');
      fetchStudents();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = students
    .filter(s => 
      s.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => a.usn.localeCompare(b.usn));

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h1 className="text-3xl font-extrabold font-serif text-white">Student Directory</h1>
              <p className="text-xs text-slate-400 mt-1">Register and manage GM University student profiles</p>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register New Student</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search USN or Name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">USN</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Program & Branch</th>
                    <th className="px-4 py-3 text-center">Semester</th>
                    <th className="px-4 py-3">Email / Contact</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {filtered.map(s => (
                    <tr key={s.usn} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-mono font-bold text-amber-400">{s.usn}</td>
                      <td className="px-4 py-3 font-semibold text-white">{s.name}</td>
                      <td className="px-4 py-3 text-slate-300">
                        {s.program} - <span className="text-slate-400">{s.branch}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-emerald-400">Sem {s.currentSemester}</td>
                      <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">{s.email || 'N/A'}</td>
                      <td className="px-4 py-3 text-center space-x-2">
                        <Link
                          to={`/student/results/GMU-202526-SEM4-${s.usn}`}
                          className="p-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 rounded-lg inline-flex"
                          title="View Grade Sheet & QR Seal"
                        >
                          <Award className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/verify/GMU-202526-SEM4-${s.usn}`}
                          className="p-1.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 rounded-lg inline-flex"
                          title="Verify on Blockchain"
                        >
                          <QrCode className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Student Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleRegisterStudent} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4">
                <h3 className="font-bold text-lg text-white">Register Student Profile</h3>
                
                <div>
                  <label className="block text-xs text-slate-400 mb-1">USN</label>
                  <input required type="text" placeholder="U24E01BS028" value={usn} onChange={e => setUsn(e.target.value.toUpperCase())} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono font-bold text-amber-400" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Student Full Name</label>
                  <input required type="text" placeholder="Vikram Patil" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Branch</label>
                  <input type="text" value={branch} onChange={e => setBranch(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email</label>
                  <input type="email" placeholder="u24e01bs028@student.gmu.ac.in" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs">Register</button>
                </div>
              </form>
            </div>
          )}

        </main>
      </div>

      <Footer />
    </div>
  );
}
