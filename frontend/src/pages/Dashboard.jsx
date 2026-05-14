import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { StatCard } from '../components/common/Stats';
import { ProgressBar } from '../components/common/Stats';
import { Clock, Target, BookOpen, Zap, Plus, ArrowRight, CheckCircle, Calendar } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2 text-sm">
      <p className="text-white/50 text-xs">{label}</p>
      <p className="text-brand-400 font-semibold">{payload[0].value.toFixed(1)}h</p>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();

  const { data: analytics } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/analytics').then(r => r.data)
  });

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions-upcoming'],
    queryFn: () => api.get('/sessions?status=pending').then(r => r.data)
  });

  const { data: goalsData } = useQuery({
    queryKey: ['goals'],
    queryFn: () => api.get('/goals').then(r => r.data)
  });

  const { data: subjectsData } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => api.get('/subjects').then(r => r.data)
  });

  const weekData = analytics?.weeklyData || [];
  const sessions = sessionsData?.sessions?.slice(0, 4) || [];
  const goals = goalsData?.goals?.filter(g => !g.completed).slice(0, 3) || [];
  const subjects = subjectsData?.subjects?.slice(0, 4) || [];
  const todayHours = weekData[weekData.length - 1]?.hours || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-white/40 text-sm mt-0.5">Here's your study overview for today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Hours" value={user?.totalStudyHours?.toFixed(1) || '0'} suffix="hrs" icon={Clock} color="#6366f1" />
        <StatCard label="Today" value={todayHours.toFixed(1)} suffix="hrs" icon={Zap} color="#8b5cf6" />
        <StatCard label="Active Goals" value={goals.length} icon={Target} color="#ec4899" />
        <StatCard label="Subjects" value={subjects.length} icon={BookOpen} color="#f59e0b" />
      </div>

      {/* Chart + Subjects */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Weekly chart */}
        <div className="lg:col-span-2 glass-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-sm">Weekly Study Hours</h3>
              <p className="text-white/40 text-xs">Last 7 days</p>
            </div>
            <Link to="/analytics" className="text-brand-400 text-xs hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={weekData} margin={{ top: 5, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                tickFormatter={d => new Date(d).toLocaleDateString('en', { weekday: 'short' })} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} fill="url(#grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Subject progress */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white text-sm">Subject Progress</h3>
            <Link to="/subjects" className="text-brand-400 text-xs hover:text-brand-300"><Plus size={14} /></Link>
          </div>
          <div className="space-y-4">
            {subjects.length === 0 ? (
              <div className="text-center py-6">
                <BookOpen size={28} className="text-white/20 mx-auto mb-2" />
                <p className="text-white/30 text-xs">No subjects yet</p>
                <Link to="/subjects" className="text-brand-400 text-xs mt-1 block hover:text-brand-300">Add subjects →</Link>
              </div>
            ) : subjects.map(s => (
              <div key={s._id}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/70 font-medium flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.subjectName}
                  </span>
                  <span className="text-white/40">{s.progress}%</span>
                </div>
                <ProgressBar value={s.progress} color={s.color} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sessions + Goals */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Upcoming sessions */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white text-sm">Upcoming Sessions</h3>
            <Link to="/planner" className="btn-ghost text-xs py-1 px-2.5 flex items-center gap-1">
              <Plus size={12} /> Add
            </Link>
          </div>
          <div className="space-y-2">
            {sessions.length === 0 ? (
              <div className="text-center py-6 text-white/30 text-sm">
                <Calendar size={28} className="mx-auto mb-2 opacity-30" />
                No upcoming sessions. <Link to="/planner" className="text-brand-400 hover:text-brand-300">Schedule one →</Link>
              </div>
            ) : sessions.map(s => (
              <div key={s._id} className="flex items-center gap-3 p-3 bg-white/3 rounded-xl hover:bg-white/5 transition-all">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.subjectId?.color || '#6366f1' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-white/80 text-sm font-medium truncate">{s.subjectId?.subjectName}</p>
                  <p className="text-white/30 text-xs">{new Date(s.sessionDate).toLocaleString()} · {s.duration}min</p>
                </div>
                <span className="badge bg-yellow-500/10 text-yellow-400">Pending</span>
              </div>
            ))}
          </div>
        </div>

        {/* Goals */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white text-sm">Active Goals</h3>
            <Link to="/goals" className="btn-ghost text-xs py-1 px-2.5 flex items-center gap-1">
              <Plus size={12} /> Add
            </Link>
          </div>
          <div className="space-y-3">
            {goals.length === 0 ? (
              <div className="text-center py-6 text-white/30 text-sm">
                <Target size={28} className="mx-auto mb-2 opacity-30" />
                No active goals. <Link to="/goals" className="text-brand-400 hover:text-brand-300">Set one →</Link>
              </div>
            ) : goals.map(g => (
              <div key={g._id} className="p-3 bg-white/3 rounded-xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-white/80 text-sm font-medium truncate flex-1">{g.title}</p>
                  <span className="text-white/40 text-xs ml-2 flex-shrink-0">{g.progress}%</span>
                </div>
                <ProgressBar value={g.progress} color="#ec4899" height={4} />
                <p className="text-white/30 text-xs mt-1.5">Due {new Date(g.deadline).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
