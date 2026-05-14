import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';

const statusConfig = {
  pending: { label: 'Pending', cls: 'bg-yellow-500/10 text-yellow-400', icon: Clock },
  completed: { label: 'Completed', cls: 'bg-emerald-500/10 text-emerald-400', icon: CheckCircle },
  missed: { label: 'Missed', cls: 'bg-red-500/10 text-red-400', icon: XCircle }
};

function SessionForm({ initial, subjects, topics, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    subjectId: subjects[0]?._id || '', topicId: '', duration: 60,
    sessionDate: new Date().toISOString().slice(0,16), notes: '', status: 'pending'
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const subTopics = topics.filter(t => t.subjectId?._id === form.subjectId || t.subjectId === form.subjectId);

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="label">Subject *</label>
        <select className="select" value={form.subjectId} onChange={e => set('subjectId', e.target.value)} required>
          {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Topic (optional)</label>
        <select className="select" value={form.topicId} onChange={e => set('topicId', e.target.value)}>
          <option value="">No specific topic</option>
          {subTopics.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Date & Time *</label>
          <input type="datetime-local" className="input" value={form.sessionDate} onChange={e => set('sessionDate', e.target.value)} required />
        </div>
        <div>
          <label className="label">Duration (min)</label>
          <input type="number" className="input" value={form.duration} onChange={e => set('duration', e.target.value)} min="15" step="15" />
        </div>
      </div>
      <div>
        <label className="label">Status</label>
        <select className="select" value={form.status} onChange={e => set('status', e.target.value)}>
          {Object.entries(statusConfig).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Session notes..." />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Saving...' : 'Save Session'}
      </button>
    </form>
  );
}

export default function Planner() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [view, setView] = useState('week');
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const { data: sessionsData, isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => api.get('/sessions').then(r => r.data)
  });
  const { data: subjectsData } = useQuery({ queryKey: ['subjects'], queryFn: () => api.get('/subjects').then(r => r.data) });
  const { data: topicsData } = useQuery({ queryKey: ['topics'], queryFn: () => api.get('/topics').then(r => r.data) });

  const createMutation = useMutation({
    mutationFn: d => api.post('/sessions', d),
    onSuccess: () => { qc.invalidateQueries(['sessions']); setModal(null); toast.success('Session scheduled!'); }
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, d }) => api.put(`/sessions/${id}`, d),
    onSuccess: () => { qc.invalidateQueries(['sessions']); setModal(null); toast.success('Session updated!'); }
  });
  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/sessions/${id}`),
    onSuccess: () => { qc.invalidateQueries(['sessions']); toast.success('Session deleted'); }
  });

  const sessions = sessionsData?.sessions || [];
  const subjects = subjectsData?.subjects || [];
  const topics = topicsData?.topics || [];
  const weekDays = [...Array(7)].map((_, i) => addDays(weekStart, i));

  const statusUpdate = (id, status) => updateMutation.mutate({ id, d: { status } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Study Planner</h1>
          <p className="page-subtitle">{sessions.length} sessions total</p>
        </div>
        <div className="flex gap-2">
          <div className="glass rounded-xl p-1 flex">
            {['list','week'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize
                  ${view === v ? 'bg-brand-500 text-white' : 'text-white/50 hover:text-white'}`}>
                {v}
              </button>
            ))}
          </div>
          <button onClick={() => setModal('add')} disabled={!subjects.length} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      {view === 'week' && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setWeekStart(d => addDays(d, -7))} className="btn-ghost text-sm py-1.5 px-3">← Prev</button>
            <span className="text-white/60 text-sm">{format(weekStart, 'MMM d')} – {format(addDays(weekStart,6), 'MMM d, yyyy')}</span>
            <button onClick={() => setWeekStart(d => addDays(d, 7))} className="btn-ghost text-sm py-1.5 px-3">Next →</button>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map(day => {
              const daySessions = sessions.filter(s => isSameDay(new Date(s.sessionDate), day));
              const isToday = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} className={`glass rounded-xl p-2 min-h-[100px] ${isToday ? 'border-brand-500/40' : ''}`}>
                  <div className={`text-xs font-semibold mb-2 text-center ${isToday ? 'text-brand-400' : 'text-white/40'}`}>
                    <div>{format(day, 'EEE')}</div>
                    <div className={`text-base ${isToday ? 'text-brand-400' : 'text-white/70'}`}>{format(day, 'd')}</div>
                  </div>
                  <div className="space-y-1">
                    {daySessions.map(s => (
                      <div key={s._id} className="text-xs p-1.5 rounded-lg cursor-pointer hover:opacity-80 transition-all"
                        style={{ backgroundColor: (s.subjectId?.color || '#6366f1') + '20', borderLeft: `2px solid ${s.subjectId?.color || '#6366f1'}` }}
                        onClick={() => setModal({ edit: s })}>
                        <p className="text-white/80 font-medium truncate">{s.subjectId?.subjectName}</p>
                        <p className="text-white/40">{s.duration}m</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="space-y-2">
          {isLoading ? [...Array(4)].map((_,i) => <div key={i} className="glass-card h-16 animate-pulse" />) :
           sessions.length === 0 ? (
            <div className="text-center py-16 glass-card">
              <Calendar size={48} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/40">No sessions yet</p>
              {subjects.length ? <button onClick={() => setModal('add')} className="btn-primary mt-4">Schedule Session</button>
                : <p className="text-white/30 text-sm mt-2">Add subjects first</p>}
            </div>
          ) : sessions.map((s, i) => {
            const StatusIcon = statusConfig[s.status].icon;
            return (
              <motion.div key={s._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="glass-card py-3 flex items-center gap-3 hover:border-white/20 transition-all group">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.subjectId?.color || '#6366f1' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-white/80 text-sm font-medium">{s.subjectId?.subjectName}</p>
                  <p className="text-white/30 text-xs">{format(new Date(s.sessionDate), 'MMM d, yyyy · h:mm a')} · {s.duration}min</p>
                  {s.topicId && <p className="text-white/30 text-xs">{s.topicId.title}</p>}
                </div>
                <span className={`badge ${statusConfig[s.status].cls}`}><StatusIcon size={11} />{statusConfig[s.status].label}</span>
                {s.status === 'pending' && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                    <button onClick={() => statusUpdate(s._id, 'completed')} className="p-1.5 rounded-lg text-white/40 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"><CheckCircle size={14} /></button>
                    <button onClick={() => statusUpdate(s._id, 'missed')} className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"><XCircle size={14} /></button>
                  </div>
                )}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                  <button onClick={() => setModal({ edit: s })} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all"><Edit2 size={13} /></button>
                  <button onClick={() => { if(confirm('Delete?')) deleteMutation.mutate(s._id); }} className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={13} /></button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal?.edit ? 'Edit Session' : 'Schedule Session'}>
        {modal === 'add' && <SessionForm subjects={subjects} topics={topics} onSubmit={createMutation.mutate} loading={createMutation.isPending} />}
        {modal?.edit && <SessionForm subjects={subjects} topics={topics} initial={modal.edit}
          onSubmit={d => updateMutation.mutate({ id: modal.edit._id, d })} loading={updateMutation.isPending} />}
      </Modal>
    </div>
  );
}
