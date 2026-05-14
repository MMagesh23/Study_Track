import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../api/axios';
import { TrendingUp, CheckCircle, XCircle, Target } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2 text-sm border border-white/10">
      <p className="text-white/50 text-xs mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.value?.toFixed(1)}{p.name === 'hours' ? 'h' : ''}</p>)}
    </div>
  );
};

export default function Analytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/analytics').then(r => r.data)
  });

  if (isLoading) return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">{[...Array(3)].map((_,i) => <div key={i} className="glass-card h-24 animate-pulse" />)}</div>
      <div className="glass-card h-64 animate-pulse" />
    </div>
  );

  const { weeklyData = [], monthlyData = [], subjectData = [], stats = {} } = data || {};

  const weeklyFormatted = weeklyData.map(d => ({
    ...d,
    day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' })
  }));

  const monthlyFormatted = monthlyData.sort((a,b) => a.day - b.day);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Your study performance insights</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-white/40 text-xs uppercase tracking-wider">Completed</span>
            <CheckCircle size={16} className="text-emerald-400" />
          </div>
          <span className="text-2xl font-bold text-white">{stats.totalCompleted || 0}</span>
          <span className="text-xs text-white/30">sessions</span>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-white/40 text-xs uppercase tracking-wider">Missed</span>
            <XCircle size={16} className="text-red-400" />
          </div>
          <span className="text-2xl font-bold text-white">{stats.totalMissed || 0}</span>
          <span className="text-xs text-white/30">sessions</span>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-white/40 text-xs uppercase tracking-wider">Active Goals</span>
            <Target size={16} className="text-brand-400" />
          </div>
          <span className="text-2xl font-bold text-white">{stats.activeGoals || 0}</span>
          <span className="text-xs text-white/30">in progress</span>
        </motion.div>
      </div>

      {/* Weekly chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-white">Weekly Study Hours</h3>
            <p className="text-white/30 text-xs">Last 7 days breakdown</p>
          </div>
          <TrendingUp size={16} className="text-brand-400" />
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={weeklyFormatted}>
            <defs>
              <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} fill="url(#weekGrad)" name="hours" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Monthly + Subject charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card">
          <h3 className="font-semibold text-white mb-1">Monthly Activity</h3>
          <p className="text-white/30 text-xs mb-4">Daily hours this month</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyFormatted}>
              <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="hours" fill="#8b5cf6" radius={[4,4,0,0]} name="hours" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card">
          <h3 className="font-semibold text-white mb-1">Subject Progress</h3>
          <p className="text-white/30 text-xs mb-4">Completion by subject</p>
          {subjectData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-white/20 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={subjectData} dataKey="progress" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, progress }) => `${name}: ${progress}%`} labelLine={false}>
                  {subjectData.map((s, i) => <Cell key={i} fill={s.color} />)}
                </Pie>
                <Tooltip formatter={v => [`${v}%`, 'Progress']} contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Subject breakdown table */}
      {subjectData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card">
          <h3 className="font-semibold text-white mb-4">Subject Breakdown</h3>
          <div className="space-y-3">
            {subjectData.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                <span className="text-white/70 text-sm flex-1">{s.name}</span>
                <span className="text-white/40 text-xs">{s.completedHours?.toFixed(1)}h studied</span>
                <div className="w-24 bg-white/5 rounded-full h-1.5">
                  <div className="h-full rounded-full transition-all" style={{ width: `${s.progress}%`, backgroundColor: s.color }} />
                </div>
                <span className="text-white/60 text-xs w-8 text-right">{s.progress}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
