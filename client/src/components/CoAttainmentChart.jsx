import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Target, Award, CheckCircle } from 'lucide-react';

export default function CoAttainmentChart({ coSummary, subjects = [] }) {
  const coData = [
    { name: 'CO1', label: 'Course Outcome 1', value: coSummary?.co1Avg || 82.5, color: '#3b82f6' },
    { name: 'CO2', label: 'Course Outcome 2', value: coSummary?.co2Avg || 85.0, color: '#10b981' },
    { name: 'CO3', label: 'Course Outcome 3', value: coSummary?.co3Avg || 78.4, color: '#f59e0b' },
    { name: 'CO4', label: 'Course Outcome 4', value: coSummary?.co4Avg || 88.2, color: '#8b5cf6' },
    { name: 'CO5', label: 'Course Outcome 5', value: coSummary?.co5Avg || 84.1, color: '#ec4899' }
  ];

  const overallAttainment = coSummary?.overallAttainment || 83.64;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-400" />
            Course Outcome (CO) Attainment Analysis
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            OBE (Outcome-Based Education) CO1 to CO5 performance analysis for student result evaluation
          </p>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-xl text-center">
          <p className="text-[10px] text-amber-400 font-bold uppercase">Average CO Attainment</p>
          <p className="text-2xl font-black text-amber-400">{overallAttainment}%</p>
        </div>
      </div>

      {/* Progress Bars & Circular Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {coData.map((co) => (
          <div key={co.name} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col items-center text-center space-y-3">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-slate-800"
                  fill="transparent"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke={co.color}
                  strokeWidth="6"
                  strokeDasharray={163.36}
                  strokeDashoffset={163.36 - (163.36 * co.value) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                  fill="transparent"
                />
              </svg>
              <span className="absolute text-sm font-bold text-white">{co.value}%</span>
            </div>
            <div>
              <p className="text-xs font-bold text-white">{co.name}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{co.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recharts Bar Graph */}
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/60">
        <h4 className="text-xs font-semibold text-slate-300 mb-4 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-amber-400" /> CO Attainment Percentage Distribution
        </h4>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={coData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                formatter={(val) => [`${val}%`, 'Attainment']}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {coData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
