import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, Target, Award, Users, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import CoAttainmentChart from '../../components/CoAttainmentChart';

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/analytics/dashboard')
      .then(r => r.json())
      .then(json => setData(json));
  }, []);

  if (!data) return null;

  const gradePieData = Object.keys(data.gradeDistribution || {}).map(g => ({
    name: `Grade ${g}`,
    value: data.gradeDistribution[g]
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b', '#ef4444'];

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
          
          <div className="border-b border-slate-800 pb-4">
            <h1 className="text-3xl font-extrabold font-serif text-white">Result & CO Attainment Analytics</h1>
            <p className="text-xs text-slate-400 mt-1">Department-wide academic performance metrics and Course Outcome analysis</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Pass Percentage</span>
              <p className="text-3xl font-black text-emerald-400">{data.passPercentage}%</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Average SGPA</span>
              <p className="text-3xl font-black text-amber-400">{data.avgSgpa}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Total Results</span>
              <p className="text-3xl font-black text-white">{data.totalResults}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Passed / Failed</span>
              <p className="text-3xl font-black text-emerald-400">{data.passCount} <span className="text-sm font-normal text-rose-400">/ {data.failCount}</span></p>
            </div>
          </div>

          {/* CO Attainment Chart */}
          <CoAttainmentChart coSummary={{
            co1Avg: data.coAttainment?.CO1,
            co2Avg: data.coAttainment?.CO2,
            co3Avg: data.coAttainment?.CO3,
            co4Avg: data.coAttainment?.CO4,
            co5Avg: data.coAttainment?.CO5,
            overallAttainment: 84.2
          }} />

          {/* Grade Distribution Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Grade Distribution Breakdown
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={gradePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {gradePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
}
