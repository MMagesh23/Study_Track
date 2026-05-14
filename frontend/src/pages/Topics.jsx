import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, FileText, CheckCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';

const statusConfig = {
  'pending': { label: 'Pending', cls: 'bg-white/5 text-white/50' },
  'in-progress': { label: 'In Progress', cls: 'bg-blue-500/10 text-blue-400' },
  'completed': { label: 'Completed', cls: 'bg-emerald-500/10 text-emerald-400' }
};

const revisionConfig = {
  'not-revised': 'Not Revised',
  'revised-once': 'Revised Once',
  'revised-multiple': 'Multiple Revisions'
};

function TopicForm({ initial, subjects, onSubmit, loading }) {
  const [form, setForm] = useState(initial || { title: '', subjectId: subjects[0]?._id || '', status: 'pending', revisionStatus: 'not-revised', weakTopic: false, notes: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="label">Topic Title *</label>
        <input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Binary Trees" required />
      </div>
      <div>
        <label className="label">Subject *</label>
        <select className="select" value={form.subjectId} onChange={e => set('subjectId', e.target.value)} required>
          {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Status</label>
          <select className="select" value={form.status} onChange={e => set('status', e.target.value)}>
            {Object.entries(statusConfig).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Revision</label>
          <select className="select" value={form.revisionStatus} onChange={e => set('revisionStatus', e.target.value)}>
            {Object.entries(revisionConfig).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={3} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Add notes..." />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.weakTopic} onChange={e => set('weakTopic', e.target.checked)}
          className="w-4 h-4 rounded accent-brand-500" />
        <span className="text-sm text-white/70">Mark as weak topic</span>
      </label>
      <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Saving...' : 'Save Topic'}
      </button>
    </form>
  );
}

export default function Topics() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [filterSubject, setFilterSubject] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const { data: subjectsData } = useQuery({ queryKey: ['subjects'], queryFn: () => api.get('/subjects').then(r => r.data) });
  const { data, isLoading } = useQuery({
    queryKey: ['topics', filterSubject],
    queryFn: () => api.get(`/topics${filterSubject ? `?subjectId=${filterSubject}` : ''}`).then(r => r.data)
  });

  const createMutation = useMutation({
    mutationFn: d => api.post('/topics', d),
    onSuccess: () => { qc.invalidateQueries(['topics']); qc.invalidateQueries(['subjects']); setModal(null); toast.success('Topic added!'); }
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, d }) => api.put(`/topics/${id}`, d),
    onSuccess: () => { qc.invalidateQueries(['topics']); qc.invalidateQueries(['subjects']); setModal(null); toast.success('Topic updated!'); }
  });
  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/topics/${id}`),
    onSuccess: () => { qc.invalidateQueries(['topics']); qc.invalidateQueries(['subjects']); toast.success('Topic deleted'); }
  });

  const subjects = subjectsData?.subjects || [];
  const topics = (data?.topics || []).filter(t => !filterStatus || t.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Topics</h1>
          <p className="page-subtitle">{topics.length} topics</p>
        </div>
        <button onClick={() => setModal('add')} disabled={!subjects.length}
          className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Topic
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <select className="select w-auto" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
          <option value="">All Subjects</option>
          {subjects.map(s => <option key={s._id} value={s._id}>{s.subjectName}</option>)}
        </select>
        <select className="select w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {Object.entries(statusConfig).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="glass-card h-16 animate-pulse" />)}</div>
      ) : topics.length === 0 ? (
        <div className="text-center py-16 glass-card">
          <FileText size={48} className="text-white/10 mx-auto mb-4" />
          <h3 className="text-white/60 font-medium mb-2">No topics found</h3>
          {subjects.length === 0
            ? <p className="text-white/30 text-sm">Add subjects first, then add topics</p>
            : <button onClick={() => setModal('add')} className="btn-primary mt-4">Add Topic</button>}
        </div>
      ) : (
        <div className="space-y-2">
          {topics.map((t, i) => (
            <motion.div
              key={t._id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass-card py-3 flex items-center gap-3 hover:border-white/20 transition-all group"
            >
              <button
                onClick={() => updateMutation.mutate({ id: t._id, d: { status: t.status === 'completed' ? 'pending' : 'completed' } })}
                className={`flex-shrink-0 transition-colors ${t.status === 'completed' ? 'text-emerald-400' : 'text-white/20 hover:text-white/50'}`}
              >
                <CheckCircle size={20} />
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={`font-medium text-sm ${t.status === 'completed' ? 'line-through text-white/40' : 'text-white/80'}`}>
                    {t.title}
                  </p>
                  {t.weakTopic && <AlertTriangle size={13} className="text-orange-400 flex-shrink-0" />}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-white/30" style={{ color: t.subjectId?.color }}>{t.subjectId?.subjectName}</span>
                  {t.revisionStatus !== 'not-revised' && (
                    <span className="text-xs text-white/30 flex items-center gap-1">
                      <RefreshCw size={10} />{revisionConfig[t.revisionStatus]}
                    </span>
                  )}
                </div>
              </div>

              <span className={`badge ${statusConfig[t.status].cls} flex-shrink-0`}>{statusConfig[t.status].label}</span>

              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                <button onClick={() => setModal({ edit: t })} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all">
                  <Edit2 size={13} />
                </button>
                <button onClick={() => { if (confirm('Delete topic?')) deleteMutation.mutate(t._id); }}
                  className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
                  <Trash2 size={13} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={modal?.edit ? 'Edit Topic' : 'Add Topic'}>
        {modal === 'add' && <TopicForm subjects={subjects} onSubmit={createMutation.mutate} loading={createMutation.isPending} />}
        {modal?.edit && (
          <TopicForm subjects={subjects} initial={modal.edit}
            onSubmit={d => updateMutation.mutate({ id: modal.edit._id, d })} loading={updateMutation.isPending} />
        )}
      </Modal>
    </div>
  );
}
