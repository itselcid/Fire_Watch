import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Flame,
  AlertTriangle,
  Users,
  CheckCircle,
  ArrowRight,
  Bell,
  Clock,
  BarChart3,
  Activity,
  MessageSquare,
  Zap,
} from 'lucide-react';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <span className="text-xl font-bold text-white">FireWatch</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link
                to="/dashboard"
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-slate-300 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-2 mb-6">
          <Zap className="w-4 h-4 text-orange-500" />
          <span className="text-orange-400 text-sm">Real-Time Incident Management</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Incident Response
          <br />
          <span className="text-orange-500">Done Right</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          FireWatch is an incident management platform with status workflows,
          activity timelines, team collaboration, and gamified response tracking.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Start Free <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold px-6 py-3 rounded-lg border border-slate-700 transition-colors"
          >
            View API Docs
          </a>
        </div>
      </section>

      {/* Status Flow */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-4">Incident Lifecycle</h2>
        <p className="text-slate-400 text-center mb-12">Every incident follows a clear status workflow</p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-6 py-4">
            <Bell className="w-6 h-6 text-red-400" />
            <div>
              <p className="font-semibold text-white">Triggered</p>
              <p className="text-xs text-slate-400">Needs attention</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-600" />
          <div className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-6 py-4">
            <CheckCircle className="w-6 h-6 text-yellow-400" />
            <div>
              <p className="font-semibold text-white">Acknowledged</p>
              <p className="text-xs text-slate-400">Being worked on</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-600" />
          <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 rounded-xl px-6 py-4">
            <CheckCircle className="w-6 h-6 text-green-400" />
            <div>
              <p className="font-semibold text-white">Resolved</p>
              <p className="text-xs text-slate-400">Issue fixed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Enterprise Features</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Priority Levels (P1-P5)</h3>
            <p className="text-slate-400">
              Classify incidents by priority. P1 critical issues get immediate attention,
              P5 informational items can wait.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center mb-4">
              <Activity className="w-6 h-6 text-orange-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Activity Timeline</h3>
            <p className="text-slate-400">
              Every action is logged. See who created, acknowledged, resolved, and
              commented on each incident.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">XP & Leaderboard</h3>
            <p className="text-slate-400">
              Gamified incident response. Engineers earn XP for resolving incidents
              and compete on the team leaderboard.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Incident Notes</h3>
            <p className="text-slate-400">
              Add context and updates as you investigate. Notes are timestamped
              and attributed to team members.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center mb-4">
              <Bell className="w-6 h-6 text-yellow-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">On-Call Management</h3>
            <p className="text-slate-400">
              Engineers can toggle on-call status. Know who's available to respond
              to incidents right now.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Service Registry</h3>
            <p className="text-slate-400">
              Register your services and track their health status. Link incidents
              to specific services for better organization.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Production Tech Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'FastAPI', desc: 'Async Python API' },
            { name: 'React', desc: 'UI Framework' },
            { name: 'PostgreSQL', desc: 'Database' },
            { name: 'JWT + OAuth2', desc: 'Authentication' },
            { name: 'SQLAlchemy', desc: 'ORM' },
            { name: 'Tailwind CSS', desc: 'Styling' },
            { name: 'Pydantic', desc: 'Validation' },
            { name: 'bcrypt', desc: 'Password Security' },
          ].map((tech) => (
            <div
              key={tech.name}
              className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 text-center"
            >
              <p className="font-semibold text-white">{tech.name}</p>
              <p className="text-sm text-slate-500">{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Try FireWatch?</h2>
          <p className="text-slate-300 mb-8">
            Experience enterprise-grade incident management.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
          >
            Create Free Account <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-sm">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>FireWatch v1.0</span>
          </div>
          <p>FireWatch v1.0</p>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange-400 hover:text-orange-300"
          >
            API Documentation
          </a>
        </div>
      </footer>
    </div>
  );
}
