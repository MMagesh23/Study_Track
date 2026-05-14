import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { User, Lock, Bell, Clock, Save, Zap } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: user?.name || '', avatar: user?.avatar || '', preferences: { dailyGoalHours: user?.preferences?.dailyGoalHours || 4, notifications: user?.preferences?.notifications ?? true } });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  const profileMutation = useMutation({
    mutationFn: d => api.put('/users/profile', d),
    onSuccess: res => { updateUser(res.data.user); toast.success('Profile updated!'); }
  });

  const passwordMutation = useMutation({
    mutationFn: d => api.put('/users/password', d),
    onSuccess: () => { toast.success('Password changed!'); setPasswords({ currentPassword: '', newPassword: '', confirm: '' }); }
  });

  const submitProfile = (e) => {
    e.preventDefault();
    profileMutation.mutate(profile);
  };

  const submitPassword = (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    if (passwords.newPassword.length < 6) return toast.error('Min 6 characters');
    passwordMutation.mutate({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: Bell },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="page-title">Profile & Settings</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      {/* Avatar card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/20 border-2 border-brand-500/30 flex items-center justify-center text-brand-400 font-bold text-2xl flex-shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="font-semibold text-white">{user?.name}</h2>
          <p className="text-white/40 text-sm">{user?.email}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="flex items-center gap-1 text-xs text-orange-400">🔥 {user?.streakCount || 0} day streak</span>
            <span className="flex items-center gap-1 text-xs text-brand-400"><Clock size={11} /> {user?.totalStudyHours?.toFixed(1) || 0}h total</span>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="glass rounded-xl p-1 flex w-fit">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all
              ${tab === t.id ? 'bg-brand-500 text-white' : 'text-white/50 hover:text-white'}`}>
            <t.icon size={13} />{t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card">
          <h3 className="font-semibold text-white mb-4 text-sm">Edit Profile</h3>
          <form onSubmit={submitProfile} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} placeholder="Your name" />
            </div>
            <div>
              <label className="label">Avatar URL</label>
              <input className="input" value={profile.avatar}
                onChange={e => setProfile(p => ({ ...p, avatar: e.target.value }))} placeholder="https://..." />
            </div>
            <div>
              <label className="label">Email (read-only)</label>
              <input className="input opacity-40 cursor-not-allowed" value={user?.email} disabled />
            </div>
            <button type="submit" disabled={profileMutation.isPending} className="btn-primary flex items-center gap-2">
              <Save size={15} />{profileMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </motion.div>
      )}

      {tab === 'password' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card">
          <h3 className="font-semibold text-white mb-4 text-sm">Change Password</h3>
          <form onSubmit={submitPassword} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input type="password" className="input" value={passwords.currentPassword}
                onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} placeholder="••••••••" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" value={passwords.newPassword}
                onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} placeholder="Min 6 characters" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" value={passwords.confirm}
                onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} placeholder="Repeat new password" />
            </div>
            <button type="submit" disabled={passwordMutation.isPending} className="btn-primary flex items-center gap-2">
              <Lock size={15} />{passwordMutation.isPending ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </motion.div>
      )}

      {tab === 'preferences' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card">
          <h3 className="font-semibold text-white mb-4 text-sm">Preferences</h3>
          <form onSubmit={submitProfile} className="space-y-5">
            <div>
              <label className="label">Daily Study Goal (hours)</label>
              <input type="number" className="input" min="1" max="24" step="0.5"
                value={profile.preferences.dailyGoalHours}
                onChange={e => setProfile(p => ({ ...p, preferences: { ...p.preferences, dailyGoalHours: parseFloat(e.target.value) } }))} />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/3 rounded-xl">
              <div>
                <p className="text-white/80 text-sm font-medium">Push Notifications</p>
                <p className="text-white/30 text-xs">Get reminders for study sessions</p>
              </div>
              <button type="button"
                onClick={() => setProfile(p => ({ ...p, preferences: { ...p.preferences, notifications: !p.preferences.notifications } }))}
                className={`relative w-11 h-6 rounded-full transition-colors ${profile.preferences.notifications ? 'bg-brand-500' : 'bg-white/10'}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${profile.preferences.notifications ? 'translate-x-5' : ''}`} />
              </button>
            </div>
            <button type="submit" disabled={profileMutation.isPending} className="btn-primary flex items-center gap-2">
              <Save size={15} />{profileMutation.isPending ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
}
