import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, getDay } from 'date-fns';
import api from '../api/axios';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selected, setSelected] = useState(null);

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => api.get('/sessions').then(r => r.data)
  });
  const { data: goalsData } = useQuery({
    queryKey: ['goals'],
    queryFn: () => api.get('/goals').then(r => r.data)
  });

  const sessions = sessionsData?.sessions || [];
  const goals = goalsData?.goals || [];
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);

  const getSessionsForDay = (day) => sessions.filter(s => isSameDay(new Date(s.sessionDate), day));
  const getGoalsForDay = (day) => goals.filter(g => isSameDay(new Date(g.deadline), day));

  const selectedSessions = selected ? getSessionsForDay(selected) : [];
  const selectedGoals = selected ? getGoalsForDay(selected) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Calendar</h1>
        <p className="page-subtitle">Your study schedule at a glance</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Calendar */}
        <div className="lg:col-span-2 glass-card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-white">{format(currentDate, 'MMMM yyyy')}</h2>
            <div className="flex gap-2">
              <button onClick={() => setCurrentDate(d => subMonths(d,1))} className="btn-ghost p-2">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setCurrentDate(new Date())} className="btn-ghost text-xs px-3 py-1.5">Today</button>
              <button onClick={() => setCurrentDate(d => addMonths(d,1))} className="btn-ghost p-2">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
              <div key={d} className="text-center text-xs text-white/30 font-medium py-1">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {[...Array(startPad)].map((_,i) => <div key={`pad-${i}`} />)}
            {days.map(day => {
              const daySessions = getSessionsForDay(day);
              const dayGoals = getGoalsForDay(day);
              const isToday = isSameDay(day, new Date());
              const isSelected = selected && isSameDay(day, selected);
              const hasContent = daySessions.length > 0 || dayGoals.length > 0;

              return (
                <motion.button
                  key={day.toISOString()}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelected(isSelected ? null : day)}
                  className={`relative aspect-square flex flex-col items-center justify-start pt-1.5 rounded-xl text-sm transition-all
                    ${isToday ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40' : ''}
                    ${isSelected && !isToday ? 'bg-white/10 border border-white/20' : ''}
                    ${!isToday && !isSelected ? 'hover:bg-white/5' : ''}
                    ${isSameMonth(day, currentDate) ? 'text-white/80' : 'text-white/20'}
                  `}
                >
                  <span className={`text-xs font-medium ${isToday ? 'font-bold' : ''}`}>{format(day, 'd')}</span>
                  {hasContent && (
                    <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center">
                      {daySessions.slice(0,2).map(s => (
                        <div key={s._id} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.subjectId?.color || '#6366f1' }} />
                      ))}
                      {dayGoals.slice(0,1).map(g => (
                        <div key={g._id} className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                      ))}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 pt-4 border-t border-white/5">
            <div className="flex items-center gap-1.5 text-xs text-white/40">
              <div className="w-2 h-2 rounded-full bg-brand-400" /> Sessions
            </div>
            <div className="flex items-center gap-1.5 text-xs text-white/40">
              <div className="w-2 h-2 rounded-full bg-pink-400" /> Goal Deadlines
            </div>
          </div>
        </div>

        {/* Day detail */}
        <div className="glass-card">
          <h3 className="font-semibold text-white mb-3 text-sm">
            {selected ? format(selected, 'EEEE, MMM d') : 'Select a date'}
          </h3>
          {!selected ? (
            <p className="text-white/30 text-sm text-center py-12">Click a date to see details</p>
          ) : selectedSessions.length === 0 && selectedGoals.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Nothing scheduled</p>
          ) : (
            <div className="space-y-3">
              {selectedSessions.map(s => (
                <div key={s._id} className="p-3 rounded-xl" style={{ backgroundColor: (s.subjectId?.color || '#6366f1') + '15', borderLeft: `3px solid ${s.subjectId?.color || '#6366f1'}` }}>
                  <p className="text-white/80 text-sm font-medium">{s.subjectId?.subjectName}</p>
                  <p className="text-white/40 text-xs mt-0.5">{format(new Date(s.sessionDate), 'h:mm a')} · {s.duration}min</p>
                  <span className={`badge mt-1 ${s.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : s.status === 'missed' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                    {s.status}
                  </span>
                </div>
              ))}
              {selectedGoals.map(g => (
                <div key={g._id} className="p-3 rounded-xl bg-pink-500/10 border-l-4 border-pink-500/60">
                  <p className="text-pink-300 text-xs font-semibold mb-0.5">GOAL DEADLINE</p>
                  <p className="text-white/80 text-sm font-medium">{g.title}</p>
                  <p className="text-white/40 text-xs">{g.progress}% complete</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
