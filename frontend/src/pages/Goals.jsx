import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Target, CheckCircle, Clock } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';
import { ProgressBar } from '../components/common/Stats';
import { format, differenceInDays } from 'date-fns';

function GoalForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || { title: '', description: '', deadline: '', targetHours: '', completedHours: 0, category: 'general' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="label">Goal Title *</label>
        <input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Complete GATE Syllabus" required />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Goal details..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Deadline *</label>
          <input type="date" className="input" value={form.deadline?.split('T')[0] || form.deadline} onChange={e => set('deadline', e.target.value)} required />
        </div>
        <div>
          <label className="label">Target Hours *</label>
          <input type="number" className="input" value={form.targetHours} onChange={e => set('targetHours', e.target.value)} min="1" placeholder="100" required />
        </div>
      </div>
      <div>
        <label className="label">Completed Hours</label>
        <input type="number" className="input" value={form.completedHours} onChange={e => set('completedHours', e.target.value)} min="0" />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Saving...' : 'Save Goal'}
      </button>
    </form>
  );
}

export default function Goals() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: () => api.get('/goals').then(r => r.data)
  });

  const createMutation = useMutation({
    mutationFn: d => api.post('/goals', d),
    onSuccess: () => { qc.invalidateQueries(['goals']); setModal(null); toast.success('Goal created!'); }
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, d }) => api.put(`/goals/${id}`, d),
    onSuccess: () => { qc.invalidateQueries(['goals']); setModal(null); toast.success('Goal updated!'); }
  });
  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/goals/${id}`),
    onSuccess: () => { qc.invalidateQueries(['goals']); toast.success('Goal deleted'); }
  });

  const allGoals = data?.goals || [];
  const goals = allGoals.filter(g =>
    filter === 'all' ? true : filter === 'active' ? !g.completed : g.completed
  );

  const getDaysLeft = (deadline) => differenceInDays(new Date(deadline), new Date());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Goal Tracker</h1>
          <p className="page-subtitle">{allGoals.filter(g => !g.completed).length} active goals</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Goal
        </button>
      </div>

      {/* Filter */}
      <div className="glass rounded-xl p-1 flex w-fit">
        {['all','active','completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all
              ${filter === f ? 'bg-brand-500 text-white' : 'text-white/50 hover:text-white'}`}>
            {f}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">{[...Array(2)].map((_,i) => <div key={i} className="glass-card h-40 animate-pulse" />)}</div>
      ) : goals.length === 0 ? (
        <div className="text-center py-16 glass-card">
          <Target size={48} className="text-white/10 mx-auto mb-4" />
          <p className="text-white/40 mb-4">No goals found</p>
          <button onClick={() => setModal('add')} className="btn-primary">Create Goal</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {goals.map((g, i) => {
            const daysLeft = getDaysLeft(g.deadline);
            const overdue = daysLeft < 0;
            return (
              <motion.div key={g._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className={`glass-card hover:border-white/20 transition-all group ${g.completed ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${g.completed ? 'bg-emerald-400' : overdue ? 'bg-red-400' : 'bg-brand-400'}`} />
                    <h3 className="font-semibold text-white text-sm truncate">{g.title}</h3>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all ml-2">
                    <button onClick={() => setModal({ edit: g })} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all"><Edit2 size={13} /></button>
                    <button onClick={() => { if(confirm('Delete goal?')) deleteMutation.mutate(g._id); }} className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={13} /></button>
                  </div>
                </div>

                {g.description && <p className="text-white/40 text-xs mb-3 line-clamp-2">{g.description}</p>}

                <div className="space-y-1.5 mb-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40">{g.completedHours}h / {g.targetHours}h</span>
                    <span className={g.completed ? 'text-emerald-400' : 'text-white/60'}>{g.progress}%</span>
                  </div>
                  <ProgressBar value={g.progress} color={g.completed ? '#10b981' : '#ec4899'} />
                </div>

                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-400' : daysLeft <= 7 ? 'text-yellow-400' : 'text-white/30'}`}>
                    <Clock size={11} />
                    {g.completed ? 'Completed' : overdue ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days left`}
                  </div>
                  {g.completed
                    ? <span className="badge bg-emerald-500/10 text-emerald-400"><CheckCircle size={11} />Done</span>
                    : <span className="text-white/30 text-xs">Due {format(new Date(g.deadline), 'MMM d, yyyy')}</span>
                  }
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal?.edit ? 'Edit Goal' : 'New Goal'}>
        {modal === 'add' && <GoalForm onSubmit={createMutation.mutate} loading={createMutation.isPending} />}
        {modal?.edit && <GoalForm initial={modal.edit} onSubmit={d => updateMutation.mutate({ id: modal.edit._id, d })} loading={updateMutation.isPending} />}
      </Modal>
    </div>
  );
}
