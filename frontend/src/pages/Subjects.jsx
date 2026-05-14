import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, BookOpen, Clock, TrendingUp } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';
import { ProgressBar } from '../components/common/Stats';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#f97316','#06b6d4'];
const PRIORITIES = ['low','medium','high'];
const DIFFICULTIES = ['easy','medium','hard'];

const priorityColors = { low: 'bg-emerald-500/10 text-emerald-400', medium: 'bg-yellow-500/10 text-yellow-400', high: 'bg-red-500/10 text-red-400' };
const diffColors = { easy: 'text-emerald-400', medium: 'text-yellow-400', hard: 'text-red-400' };

function SubjectForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || { subjectName: '', priority: 'medium', difficulty: 'medium', color: '#6366f1', estimatedHours: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="label">Subject Name *</label>
        <input className="input" value={form.subjectName} onChange={e => set('subjectName', e.target.value)} placeholder="e.g. Data Structures" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Priority</label>
          <select className="select" value={form.priority} onChange={e => set('priority', e.target.value)}>
            {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Difficulty</label>
          <select className="select" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
            {DIFFICULTIES.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Estimated Hours</label>
        <input type="number" className="input" value={form.estimatedHours} onChange={e => set('estimatedHours', e.target.value)} placeholder="0" min="0" />
      </div>
      <div>
        <label className="label">Color Label</label>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button key={c} type="button" onClick={() => set('color', c)}
              className={`w-7 h-7 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-offset-surface-900 ring-white scale-110' : ''}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Saving...' : 'Save Subject'}
      </button>
    </form>
  );
}

export default function Subjects() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // null | 'add' | {edit: subject}

  const { data, isLoading } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => api.get('/subjects').then(r => r.data)
  });

  const createMutation = useMutation({
    mutationFn: d => api.post('/subjects', d),
    onSuccess: () => { qc.invalidateQueries(['subjects']); setModal(null); toast.success('Subject added!'); },
    onError: err => toast.error(err.response?.data?.message || 'Error')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, d }) => api.put(`/subjects/${id}`, d),
    onSuccess: () => { qc.invalidateQueries(['subjects']); setModal(null); toast.success('Subject updated!'); },
    onError: err => toast.error(err.response?.data?.message || 'Error')
  });

  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/subjects/${id}`),
    onSuccess: () => { qc.invalidateQueries(['subjects']); toast.success('Subject deleted'); }
  });

  const subjects = data?.subjects || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Subjects</h1>
          <p className="page-subtitle">{subjects.length} subject{subjects.length !== 1 ? 's' : ''} tracked</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Subject
        </button>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="glass-card h-40 animate-pulse" />)}
        </div>
      ) : subjects.length === 0 ? (
        <div className="text-center py-20 glass-card">
          <BookOpen size={48} className="text-white/10 mx-auto mb-4" />
          <h3 className="text-white/60 font-medium mb-2">No subjects yet</h3>
          <p className="text-white/30 text-sm mb-6">Add your first subject to start tracking</p>
          <button onClick={() => setModal('add')} className="btn-primary">Add Subject</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((s, i) => (
            <motion.div
              key={s._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card hover:border-white/20 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                  <h3 className="font-semibold text-white text-sm leading-tight">{s.subjectName}</h3>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => setModal({ edit: s })}
                    className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all">
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => { if (confirm('Delete subject?')) deleteMutation.mutate(s._id); }}
                    className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                <span className={`badge ${priorityColors[s.priority]}`}>{s.priority}</span>
                <span className={`badge bg-white/5 ${diffColors[s.difficulty]}`}>{s.difficulty}</span>
              </div>

              <div className="space-y-1.5 mb-3">
                <div className="flex justify-between text-xs text-white/40">
                  <span>Progress</span><span>{s.progress}%</span>
                </div>
                <ProgressBar value={s.progress} color={s.color} />
              </div>

              <div className="flex gap-4 text-xs text-white/30">
                <span className="flex items-center gap-1"><Clock size={11} /> {s.completedHours?.toFixed(1) || 0}/{s.estimatedHours || 0}h</span>
                <span className="flex items-center gap-1"><TrendingUp size={11} /> {s.progress}% done</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)}
        title={modal?.edit ? 'Edit Subject' : 'Add Subject'}>
        {modal === 'add' && (
          <SubjectForm onSubmit={createMutation.mutate} loading={createMutation.isPending} />
        )}
        {modal?.edit && (
          <SubjectForm
            initial={modal.edit}
            onSubmit={d => updateMutation.mutate({ id: modal.edit._id, d })}
            loading={updateMutation.isPending}
          />
        )}
      </Modal>
    </div>
  );
}
