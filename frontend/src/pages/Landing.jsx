import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Navbar */}
      <header className="border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#DC2626] flex items-center justify-center">
              <span className="text-white font-bold text-base font-[Sora]">F</span>
            </div>
            <span className="text-lg font-semibold text-black font-[Sora]">FireWatch</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium px-5 py-2 font-[Sora] text-sm transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-[#666666] hover:text-black font-medium text-sm font-[Sora] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium px-5 py-2 font-[Sora] text-sm transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 border border-[#E5E5E5] px-4 py-2 mb-8">
          <div className="w-2 h-2 bg-[#22C55E]" />
          <span className="text-xs font-medium text-[#666666] font-['IBM_Plex_Mono'] uppercase tracking-wider">
            Real-Time Incident Management
          </span>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-black font-[Sora] leading-tight tracking-[-2px] mb-6">
          Incident Response
          <br />
          <span className="text-[#DC2626]">for Modern Teams</span>
        </h1>

        <p className="text-lg text-[#666666] max-w-xl mx-auto mb-10 font-[Sora]">
          FireWatch is an incident management platform with status workflows,
          activity timelines, team collaboration, and gamified response tracking.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold px-7 py-3 font-[Sora] text-sm transition-colors"
          >
            Start Free Trial <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[#E5E5E5] hover:border-black text-black font-semibold px-7 py-3 font-[Sora] text-sm transition-colors"
          >
            View Demo
          </a>
        </div>
      </section>

      {/* Stats Row */}
      <section className="border-t border-b border-[#E5E5E5]">
        <div className="max-w-4xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '99.9%', label: 'Uptime SLA' },
            { value: '<2min', label: 'Mean Response' },
            { value: '500+', label: 'Teams Active' },
            { value: '24/7', label: 'Monitoring' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-bold text-black font-[Sora] tracking-[-1px]">{stat.value}</p>
              <p className="text-xs text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E5E5] py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[#999999] text-sm font-[Sora]">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-[#DC2626] flex items-center justify-center">
              <span className="text-white font-bold text-[8px] font-[Sora]">F</span>
            </div>
            <span>FireWatch v1.0</span>
          </div>
          <p className="font-['IBM_Plex_Mono'] text-xs">Incident Response Platform</p>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#DC2626] hover:text-[#B91C1C] transition-colors"
          >
            API Documentation
          </a>
        </div>
      </footer>
    </div>
  );
}
