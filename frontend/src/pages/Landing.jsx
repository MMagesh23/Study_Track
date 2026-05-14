import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Zap, BarChart2, Target, Calendar, BookOpen, ArrowRight, Check } from 'lucide-react';

const features = [
  { icon: BookOpen, title: 'Smart Subject Planner', desc: 'Organize subjects by priority, difficulty and track completion with visual progress.', color: '#6366f1' },
  { icon: Calendar, title: 'Study Session Scheduler', desc: 'Plan your study sessions with daily, weekly and calendar views.', color: '#8b5cf6' },
  { icon: Target, title: 'Goal Tracker', desc: 'Set study goals with deadlines, track progress and celebrate milestones.', color: '#ec4899' },
  { icon: BarChart2, title: 'Advanced Analytics', desc: 'Gain insights with daily, weekly and monthly productivity charts.', color: '#f59e0b' },
];

const stats = [
  { value: '50K+', label: 'Active Students' },
  { value: '2M+', label: 'Study Sessions' },
  { value: '98%', label: 'Goal Completion Rate' },
  { value: '4.9★', label: 'User Rating' },
];

const fadeUp = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 } };

export default function Landing() {
  return (
    <div className="min-h-screen mesh-bg text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between glass rounded-2xl px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-bold text-white text-lg">StudyTrack</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-white/60 hover:text-white text-sm font-medium transition-colors">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-24 px-4 text-center">
        <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-brand-300 mb-8 border border-brand-500/20">
          <Zap size={14} className="text-brand-400" />
          <span>The smartest way to study</span>
        </motion.div>

        <motion.h1 {...fadeUp} transition={{ delay: 0.2 }} className="text-5xl md:text-7xl font-extrabold mb-6 leading-none tracking-tight">
          Study Smarter,<br />
          <span className="gradient-text">Track Better</span>
        </motion.h1>

        <motion.p {...fadeUp} transition={{ delay: 0.3 }} className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          The all-in-one self-study planner for GATE, Placements, and Competitive Exams.
          Plan sessions, track goals, and analyze your productivity — all in one place.
        </motion.p>

        <motion.div {...fadeUp} transition={{ delay: 0.4 }} className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-6 py-3 glow">
            Start for Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-ghost text-base px-6 py-3">Sign In</Link>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * i }}
              className="glass-card text-center"
            >
              <div className="text-3xl font-extrabold gradient-text">{s.value}</div>
              <div className="text-white/40 text-sm mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUp} className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Everything you need to excel</h2>
            <p className="text-white/40 text-lg">Built for serious students who want results.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="glass-card hover:border-brand-500/30 transition-all group"
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: f.color + '20' }}>
                  <f.icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center glass-card border-brand-500/20">
          <h2 className="text-3xl font-bold mb-3">Ready to transform your studies?</h2>
          <p className="text-white/50 mb-8">Join thousands of students achieving their goals with StudyTrack.</p>
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center mb-8">
            {['No credit card required', 'Free forever plan', 'Cancel anytime'].map(t => (
              <div key={t} className="flex items-center gap-2 text-sm text-white/60">
                <Check size={14} className="text-emerald-400" /> {t}
              </div>
            ))}
          </div>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-base glow">
            Get Started Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 border-t border-white/5 text-center text-white/30 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Zap size={14} className="text-brand-400" />
          <span className="font-semibold text-white/50">StudyTrack</span>
        </div>
        <p>© {new Date().getFullYear()} StudyTrack. Built for serious learners.</p>
      </footer>
    </div>
  );
}
