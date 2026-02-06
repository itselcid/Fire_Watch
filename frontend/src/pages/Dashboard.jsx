import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { incidentAPI, userAPI } from '../services/api';
import {
  Flame,
  Plus,
  LogOut,
  AlertTriangle,
  AlertCircle,
  Info,
  Clock,
  User,
  CheckCircle,
  Search,
  RefreshCw,
  X,
  Bell,
  BellOff,
  Filter,
  Trophy,
  Play,
  MessageSquare,
  ChevronRight,
  Activity,
  Users,
  Star,
} from 'lucide-react';

const severityConfig = {
  critical: { color: 'bg-red-500', textColor: 'text-red-400', bgLight: 'bg-red-500/20', icon: AlertTriangle },
  high: { color: 'bg-orange-500', textColor: 'text-orange-400', bgLight: 'bg-orange-500/20', icon: AlertCircle },
  medium: { color: 'bg-yellow-500', textColor: 'text-yellow-400', bgLight: 'bg-yellow-500/20', icon: AlertCircle },
  low: { color: 'bg-blue-500', textColor: 'text-blue-400', bgLight: 'bg-blue-500/20', icon: Info },
};

const priorityConfig = {
  P1: { color: 'bg-red-600', label: 'P1 - Critical' },
  P2: { color: 'bg-orange-500', label: 'P2 - High' },
  P3: { color: 'bg-yellow-500', label: 'P3 - Medium' },
  P4: { color: 'bg-blue-500', label: 'P4 - Low' },
  P5: { color: 'bg-slate-500', label: 'P5 - Info' },
};

const statusConfig = {
  triggered: { color: 'bg-red-500', textColor: 'text-red-400', label: 'Triggered', icon: Bell },
  acknowledged: { color: 'bg-yellow-500', textColor: 'text-yellow-400', label: 'Acknowledged', icon: CheckCircle },
  resolved: { color: 'bg-green-500', textColor: 'text-green-400', label: 'Resolved', icon: CheckCircle },
};

function getTimeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function IncidentCard({ incident, ackCount, onStatusChange, onViewDetails }) {
  const sevConfig = severityConfig[incident.severity?.toLowerCase()] || severityConfig.low;
  const statConfig = statusConfig[incident.status] || statusConfig.triggered;
  const Icon = sevConfig.icon;
  const StatusIcon = statConfig.icon;

  return (
    <div
      className={`bg-slate-800/50 border rounded-xl p-5 hover:border-slate-500 transition-all cursor-pointer ${
        incident.status === 'triggered' ? 'border-red-500/50' : 'border-slate-700'
      }`}
      onClick={() => onViewDetails(incident)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${sevConfig.bgLight}`}>
            <Icon className={`w-5 h-5 ${sevConfig.textColor}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded font-mono ${priorityConfig[incident.priority]?.color || 'bg-slate-500'} text-white`}>
                {incident.priority}
              </span>
              <h3 className="font-semibold text-white">{incident.title}</h3>
            </div>
            <p className="text-sm text-slate-400">{incident.service_name}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${statConfig.color}/20`}>
          <StatusIcon className={`w-3.5 h-3.5 ${statConfig.textColor}`} />
          <span className={`text-xs font-medium ${statConfig.textColor}`}>{statConfig.label}</span>
        </div>
      </div>

      <p className="text-slate-300 text-sm mb-4 line-clamp-2">{incident.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="w-4 h-4" />
            {getTimeAgo(incident.created_at)}
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <User className="w-4 h-4" />
            {incident.owner?.username}
          </div>
          {ackCount > 0 && (
            <div className="flex items-center gap-1.5 text-green-400">
              <CheckCircle className="w-4 h-4" />
              {ackCount}
            </div>
          )}
        </div>

        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          {incident.status === 'triggered' && (
            <button
              onClick={() => onStatusChange(incident.id, 'acknowledged')}
              className="px-3 py-1.5 text-sm bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-colors"
            >
              Acknowledge
            </button>
          )}
          {incident.status === 'acknowledged' && (
            <button
              onClick={() => onStatusChange(incident.id, 'resolved')}
              className="px-3 py-1.5 text-sm bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
            >
              Resolve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CreateIncidentModal({ onClose, onCreated }) {
  const [title, setTitle] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [priority, setPriority] = useState('P3');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await incidentAPI.create({
        title,
        service_name: serviceName,
        description,
        severity,
        priority,
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create incident');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Report New Incident</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
              placeholder="Brief description of the issue"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Service</label>
            <input
              type="text"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
              placeholder="e.g., api-gateway, payment-service"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-600 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 resize-none"
              placeholder="Detailed description of what's happening..."
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-600 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-600 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-orange-500"
              >
                <option value="P1">P1 - Critical</option>
                <option value="P2">P2 - High</option>
                <option value="P3">P3 - Medium</option>
                <option value="P4">P4 - Low</option>
                <option value="P5">P5 - Informational</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? 'Creating...' : 'Create Incident'}
          </button>
        </form>
      </div>
    </div>
  );
}

function IncidentDetailModal({ incident, onClose, onStatusChange, onNoteAdded }) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await incidentAPI.getOne(incident.id);
        setDetails(response.data);
      } catch (err) {
        console.error('Failed to fetch incident details');
      }
    };
    fetchDetails();
  }, [incident.id]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setLoading(true);
    try {
      await incidentAPI.addNote(incident.id, note);
      setNote('');
      const response = await incidentAPI.getOne(incident.id);
      setDetails(response.data);
      onNoteAdded();
    } catch (err) {
      alert('Failed to add note');
    } finally {
      setLoading(false);
    }
  };

  const sevConfig = severityConfig[incident.severity?.toLowerCase()] || severityConfig.low;
  const statConfig = statusConfig[incident.status] || statusConfig.triggered;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded font-mono ${priorityConfig[incident.priority]?.color} text-white`}>
                  {incident.priority}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded ${sevConfig.bgLight} ${sevConfig.textColor}`}>
                  {incident.severity}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded ${statConfig.color}/20 ${statConfig.textColor}`}>
                  {statConfig.label}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-white">{incident.title}</h2>
              <p className="text-slate-400 text-sm mt-1">{incident.service_name}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Description</h3>
            <p className="text-white">{incident.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">Created:</span>
              <span className="text-white ml-2">{new Date(incident.created_at).toLocaleString()}</span>
            </div>
            <div>
              <span className="text-slate-400">Reporter:</span>
              <span className="text-white ml-2">{incident.owner?.username}</span>
            </div>
            {incident.acknowledged_at && (
              <div>
                <span className="text-slate-400">Acknowledged:</span>
                <span className="text-white ml-2">{new Date(incident.acknowledged_at).toLocaleString()}</span>
              </div>
            )}
            {incident.resolved_at && (
              <div>
                <span className="text-slate-400">Resolved:</span>
                <span className="text-white ml-2">{new Date(incident.resolved_at).toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Timeline */}
          {details?.timeline && details.timeline.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Timeline
              </h3>
              <div className="space-y-3">
                {details.timeline.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5" />
                    <div>
                      <p className="text-white">
                        <span className="font-medium">{activity.user?.username || 'System'}</span>
                        {' '}{activity.action.replace('_', ' ')}
                      </p>
                      {activity.details && <p className="text-slate-400 text-xs">{activity.details}</p>}
                      <p className="text-slate-500 text-xs">{getTimeAgo(activity.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {details?.notes && details.notes.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" /> Notes
              </h3>
              <div className="space-y-3">
                {details.notes.map((n) => (
                  <div key={n.id} className="bg-slate-900/50 rounded-lg p-3">
                    <p className="text-white text-sm">{n.content}</p>
                    <p className="text-slate-500 text-xs mt-1">
                      {n.user?.username} · {getTimeAgo(n.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add Note */}
          <form onSubmit={handleAddNote} className="flex gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note..."
              className="flex-1 bg-slate-900/50 border border-slate-600 rounded-lg py-2 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={loading || !note.trim()}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-600 text-white rounded-lg transition-colors"
            >
              Add
            </button>
          </form>
        </div>

        <div className="p-4 border-t border-slate-700 flex justify-end gap-3">
          {incident.status === 'triggered' && (
            <button
              onClick={() => { onStatusChange(incident.id, 'acknowledged'); onClose(); }}
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
            >
              Acknowledge
            </button>
          )}
          {incident.status === 'acknowledged' && (
            <button
              onClick={() => { onStatusChange(incident.id, 'resolved'); onClose(); }}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
            >
              Resolve
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [isOnCall, setIsOnCall] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchIncidents = async () => {
    try {
      const response = await incidentAPI.getAll({ search, status: statusFilter });
      setIncidents(response.data);
    } catch (err) {
      console.error('Failed to fetch incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await incidentAPI.getMetrics();
      setMetrics(response.data);
    } catch (err) {
      console.error('Failed to fetch metrics');
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await incidentAPI.getLeaderboard(5);
      setLeaderboard(response.data);
    } catch (err) {
      console.error('Failed to fetch leaderboard');
    }
  };

  const fetchUserStatus = async () => {
    try {
      const response = await userAPI.getMe();
      setIsOnCall(response.data.is_on_call);
      setCurrentUser(response.data);
    } catch (err) {
      console.error('Failed to fetch user status');
    }
  };

  useEffect(() => {
    fetchIncidents();
    fetchMetrics();
    fetchLeaderboard();
    fetchUserStatus();
  }, [search, statusFilter]);

  const handleStatusChange = async (incidentId, newStatus) => {
    try {
      await incidentAPI.updateStatus(incidentId, newStatus);
      fetchIncidents();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update status');
    }
  };

  const handleToggleOnCall = async () => {
    try {
      const response = await userAPI.toggleOnCall();
      setIsOnCall(response.data.is_on_call);
    } catch (err) {
      alert('Failed to toggle on-call status');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <h1 className="text-xl font-bold text-white">FireWatch</h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/team')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-slate-700/50 text-slate-400 border border-slate-600 hover:text-white hover:border-slate-500 transition-colors"
            >
              <Users className="w-4 h-4" />
              Team
            </button>
            <button
              onClick={handleToggleOnCall}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                isOnCall
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-400 border border-slate-600'
              }`}
            >
              {isOnCall ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              {isOnCall ? 'On-Call' : 'Off-Duty'}
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Incident
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Metrics and Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
          {/* Metrics Cards */}
          <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics && (
              <>
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                  <p className="text-slate-400 text-sm">Open Incidents</p>
                  <p className="text-3xl font-bold text-white">{metrics.open_incidents}</p>
                </div>
                <div className="bg-slate-800/50 border border-red-500/30 rounded-xl p-4">
                  <p className="text-slate-400 text-sm flex items-center gap-1">
                    <Bell className="w-3 h-3" /> Triggered
                  </p>
                  <p className="text-3xl font-bold text-red-400">{metrics.triggered}</p>
                </div>
                <div className="bg-slate-800/50 border border-yellow-500/30 rounded-xl p-4">
                  <p className="text-slate-400 text-sm flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Acknowledged
                  </p>
                  <p className="text-3xl font-bold text-yellow-400">{metrics.acknowledged}</p>
                </div>
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                  <p className="text-slate-400 text-sm">Critical Open</p>
                  <p className="text-3xl font-bold text-red-400">{metrics.critical_open}</p>
                </div>
              </>
            )}
          </div>

          {/* Leaderboard Card */}
          <div className="bg-slate-800/50 border border-orange-500/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-4 h-4 text-orange-400" />
              <h3 className="text-sm font-medium text-slate-300">Top Engineers</h3>
            </div>
            <div className="space-y-2">
              {leaderboard.slice(0, 5).map((user, idx) => (
                <div key={user.id} className="flex items-center gap-2">
                  <span className={`w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold ${
                    idx === 0 ? 'bg-yellow-500 text-black' :
                    idx === 1 ? 'bg-slate-300 text-black' :
                    idx === 2 ? 'bg-orange-600 text-white' :
                    'bg-slate-700 text-slate-300'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className="flex-1 text-sm text-white truncate">{user.username}</span>
                  <span className="text-xs text-orange-400 font-mono">{user.xp} XP</span>
                </div>
              ))}
              {leaderboard.length === 0 && (
                <p className="text-sm text-slate-500">No data yet</p>
              )}
            </div>
            {currentUser && (
              <div className="mt-3 pt-3 border-t border-slate-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Your XP</span>
                  <span className="text-orange-400 font-bold">{currentUser.xp || 0} XP</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search incidents..."
              className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            {['', 'triggered', 'acknowledged', 'resolved'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  statusFilter === status
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-800/50 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                {status || 'All'}
              </button>
            ))}
          </div>

          <button
            onClick={() => { fetchIncidents(); fetchMetrics(); fetchLeaderboard(); }}
            className="p-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>

        {/* Incidents */}
        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-800 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-slate-400">No incidents found. All systems operational!</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {incidents.map((item) => (
              <IncidentCard
                key={item.Incident.id}
                incident={item.Incident}
                ackCount={item.Acknowledgments}
                onStatusChange={handleStatusChange}
                onViewDetails={(inc) => setSelectedIncident(inc)}
              />
            ))}
          </div>
        )}
      </main>

      {showCreateModal && (
        <CreateIncidentModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => { fetchIncidents(); fetchMetrics(); fetchLeaderboard(); }}
        />
      )}

      {selectedIncident && (
        <IncidentDetailModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onStatusChange={handleStatusChange}
          onNoteAdded={fetchIncidents}
        />
      )}
    </div>
  );
}
