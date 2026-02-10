import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle } from 'lucide-react';


export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-black flex-col justify-between p-12">
        <div>
          <Link to="/" className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-[#DC2626] flex items-center justify-center">
              <span className="text-white font-bold text-xl font-[Sora]">F</span>
            </div>
            <span className="text-xl font-semibold text-white font-[Sora]">FireWatch</span>
          </Link>
          <h2 className="text-4xl font-bold text-white font-[Sora] leading-tight tracking-[-2px] mb-4">
            Incident Response
            <br />
            Platform
          </h2>
          <p className="text-[#666666] font-[Sora] text-sm max-w-sm">
            Enterprise-grade incident management with real-time collaboration and gamified response tracking.
          </p>
        </div>
        <div className="flex gap-12">
          <div>
            <p className="text-3xl font-bold text-white font-[Sora] tracking-[-1px]">99.9%</p>
            <p className="text-[10px] text-[#666666] font-['IBM_Plex_Mono'] uppercase tracking-wider mt-1">Uptime</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white font-[Sora] tracking-[-1px]">&lt;2m</p>
            <p className="text-[10px] text-[#666666] font-['IBM_Plex_Mono'] uppercase tracking-wider mt-1">Response</p>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 bg-white flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-[#DC2626] flex items-center justify-center">
              <span className="text-white font-bold text-base font-[Sora]">F</span>
            </div>
            <span className="text-lg font-semibold text-black font-[Sora]">FireWatch</span>
          </Link>

          <h1 className="text-2xl font-bold text-black font-[Sora] tracking-[-1px] mb-1">Sign In</h1>
          <p className="text-sm text-[#999999] font-[Sora] mb-8">Enter your credentials to continue</p>

          {error && (
            <div className="mb-6 p-3 bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2 text-[#DC2626] text-sm font-[Sora]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-[#E5E5E5] py-3 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black transition-colors bg-white"
                placeholder="engineer@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#E5E5E5] py-3 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black transition-colors bg-white"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 text-white font-semibold py-3 font-[Sora] text-sm transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#999999] font-[Sora]">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#DC2626] hover:text-[#B91C1C] font-medium">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
