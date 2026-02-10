import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import {
  LayoutGrid,
  TrendingUp,
  Users,
  MessageSquare,
  Bell,
  LogOut,
} from 'lucide-react';

const navItems = [
  { icon: LayoutGrid, path: '/dashboard', label: 'Dashboard' },
  { icon: TrendingUp, path: '/dashboard', label: 'Analytics' },
  { icon: Users, path: '/team', label: 'Team' },
  { icon: MessageSquare, path: '/team', label: 'Messages' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [initials, setInitials] = useState('');

  useEffect(() => {
    userAPI.getMe().then((res) => {
      const name = res.data.username || '';
      setInitials(name.slice(0, 2).toUpperCase());
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-16 min-h-screen bg-black flex flex-col justify-between py-8 items-center shrink-0">
      <div className="flex flex-col items-center gap-8">
        {/* Logo */}
        <div
          className="w-8 h-8 bg-[#DC2626] flex items-center justify-center cursor-pointer"
          onClick={() => navigate('/dashboard')}
        >
          <span className="text-white font-bold text-base font-[Sora]">F</span>
        </div>

        {/* Nav Icons */}
        <nav className="flex flex-col items-center gap-1">
          {navItems.map(({ icon: Icon, path, label }) => {
            const isActive = location.pathname === path;
            return (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="w-10 h-10 flex items-center justify-center transition-colors"
                title={label}
              >
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-white' : 'text-[#666666] hover:text-white'}`} />
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-6">
        <button
          onClick={handleLogout}
          className="w-10 h-10 flex items-center justify-center"
          title="Log out"
        >
          <LogOut className="w-[18px] h-[18px] text-[#666666] hover:text-white transition-colors" />
        </button>
        <div className="w-8 h-8 bg-[#333333] flex items-center justify-center">
          <span className="text-white text-[10px] font-semibold font-[Sora]">{initials}</span>
        </div>
      </div>
    </aside>
  );
}
