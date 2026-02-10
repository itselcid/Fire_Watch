import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { incidentAPI, userAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import {
  Plus,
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
  MessageSquare,
  Activity,
} from 'lucide-react';

const severityConfig = {
  critical: { color: 'bg-red-500', textColor: 'text-red-600', label: 'Critical' },
  high: { color: 'bg-orange-500', textColor: 'text-orange-600', label: 'High' },
  medium: { color: 'bg-yellow-500', textColor: 'text-yellow-600', label: 'Medium' },
  low: { color: 'bg-blue-500', textColor: 'text-blue-600', label: 'Low' },
};

const priorityConfig = {
  P1: { color: 'bg-red-600', label: 'P1' },
  P2: { color: 'bg-orange-500', label: 'P2' },
  P3: { color: 'bg-yellow-500', label: 'P3' },
  P4: { color: 'bg-blue-500', label: 'P4' },
  P5: { color: 'bg-[#999999]', label: 'P5' },
};

const statusConfig = {
  triggered: { color: '#DC2626', textColor: 'text-red-600', bgColor: 'bg-red-50', label: 'Triggered' },
  acknowledged: { color: '#3B82F6', textColor: 'text-blue-600', bgColor: 'bg-blue-50', label: 'Acknowledged' },
  resolved: { color: '#22C55E', textColor: 'text-green-600', bgColor: 'bg-green-50', label: 'Resolved' },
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

function IncidentRow({ incident, ackCount, onStatusChange, onViewDetails }) {
  const statConfig = statusConfig[incident.status] || statusConfig.triggered;

  return (
    <div
      className="flex items-center gap-4 px-5 py-4 border-b border-[#E5E5E5] hover:bg-[#F5F5F5] cursor-pointer transition-colors"
      onClick={() => onViewDetails(incident)}
    >
      {/* Status Color Indicator */}
      <div className="w-1 h-10 shrink-0" style={{ backgroundColor: statConfig.color }} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-[10px] px-1.5 py-0.5 font-['IBM_Plex_Mono'] font-medium text-white ${priorityConfig[incident.priority]?.color || 'bg-[#999999]'}`}>
            {incident.priority}
          </span>
          <h3 className="font-medium text-black font-[Sora] text-sm truncate">{incident.title}</h3>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#999999] font-[Sora]">
          <span>{incident.service_name}</span>
          <span>·</span>
          <span>{getTimeAgo(incident.created_at)}</span>
          <span>·</span>
          <span>{incident.owner?.username}</span>
          {ackCount > 0 && (
            <>
              <span>·</span>
              <span className="text-[#22C55E] flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> {ackCount}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Status Badge */}
      <span className={`text-xs font-medium px-2.5 py-1 ${statConfig.bgColor} ${statConfig.textColor} font-[Sora]`}>
        {statConfig.label}
      </span>

      {/* Action Buttons */}
      <div className="flex gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
        {incident.status === 'triggered' && (
          <button
            onClick={() => onStatusChange(incident.id, 'acknowledged')}
            className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium font-[Sora] transition-colors"
          >
            Acknowledge
          </button>
        )}
        {incident.status === 'acknowledged' && (
          <button
            onClick={() => onStatusChange(incident.id, 'resolved')}
            className="px-3 py-1.5 text-xs bg-green-50 text-green-600 hover:bg-green-100 font-medium font-[Sora] transition-colors"
          >
            Resolve
          </button>
        )}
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
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-[#E5E5E5] p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-black font-[Sora] tracking-[-0.5px]">Report New Incident</h2>
          <button onClick={onClose} className="text-[#999999] hover:text-black">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-sm font-[Sora]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-[#E5E5E5] py-2.5 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black bg-white"
              placeholder="Brief description of the issue"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">Service</label>
            <input
              type="text"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full border border-[#E5E5E5] py-2.5 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black bg-white"
              placeholder="e.g., api-gateway, payment-service"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-[#E5E5E5] py-2.5 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black resize-none bg-white"
              placeholder="Detailed description of what's happening..."
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full border border-[#E5E5E5] py-2.5 px-4 text-black font-[Sora] text-sm focus:outline-none focus:border-black bg-white"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border border-[#E5E5E5] py-2.5 px-4 text-black font-[Sora] text-sm focus:outline-none focus:border-black bg-white"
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
            className="w-full bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 text-white font-semibold py-3 font-[Sora] text-sm transition-colors"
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
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-[#E5E5E5] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-[#E5E5E5]">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] px-1.5 py-0.5 font-['IBM_Plex_Mono'] font-medium text-white ${priorityConfig[incident.priority]?.color}`}>
                  {incident.priority}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 font-['IBM_Plex_Mono'] font-medium ${sevConfig.textColor} bg-[#F5F5F5]`}>
                  {incident.severity}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 font-['IBM_Plex_Mono'] font-medium ${statConfig.textColor} ${statConfig.bgColor}`}>
                  {statConfig.label}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-black font-[Sora] tracking-[-0.5px]">{incident.title}</h2>
              <p className="text-[#999999] text-xs font-[Sora] mt-1">{incident.service_name}</p>
            </div>
            <button onClick={onClose} className="text-[#999999] hover:text-black">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-2">Description</h3>
            <p className="text-black text-sm font-[Sora]">{incident.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm font-[Sora]">
            <div>
              <span className="text-[#999999]">Created:</span>
              <span className="text-black ml-2">{new Date(incident.created_at).toLocaleString()}</span>
            </div>
            <div>
              <span className="text-[#999999]">Reporter:</span>
              <span className="text-black ml-2">{incident.owner?.username}</span>
            </div>
            {incident.acknowledged_at && (
              <div>
                <span className="text-[#999999]">Acknowledged:</span>
                <span className="text-black ml-2">{new Date(incident.acknowledged_at).toLocaleString()}</span>
              </div>
            )}
            {incident.resolved_at && (
              <div>
                <span className="text-[#999999]">Resolved:</span>
                <span className="text-black ml-2">{new Date(incident.resolved_at).toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Timeline */}
          {details?.timeline && details.timeline.length > 0 && (
            <div>
              <h3 className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-3 flex items-center gap-2">
                <Activity className="w-3 h-3" /> Timeline
              </h3>
              <div className="space-y-3">
                {details.timeline.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 text-sm">
                    <div className="w-1.5 h-1.5 bg-[#DC2626] mt-1.5 shrink-0" />
                    <div>
                      <p className="text-black font-[Sora]">
                        <span className="font-medium">{activity.user?.username || 'System'}</span>
                        {' '}{activity.action.replace('_', ' ')}
                      </p>
                      {activity.details && <p className="text-[#999999] text-xs font-[Sora]">{activity.details}</p>}
                      <p className="text-[#CCCCCC] text-xs font-['IBM_Plex_Mono']">{getTimeAgo(activity.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {details?.notes && details.notes.length > 0 && (
            <div>
              <h3 className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-3 flex items-center gap-2">
                <MessageSquare className="w-3 h-3" /> Notes
              </h3>
              <div className="space-y-3">
                {details.notes.map((n) => (
                  <div key={n.id} className="bg-[#F5F5F5] p-3">
                    <p className="text-black text-sm font-[Sora]">{n.content}</p>
                    <p className="text-[#999999] text-xs font-[Sora] mt-1">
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
              className="flex-1 border border-[#E5E5E5] py-2 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black bg-white"
            />
            <button
              type="submit"
              disabled={loading || !note.trim()}
              className="px-4 py-2 bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-[#E5E5E5] disabled:text-[#999999] text-white font-[Sora] text-sm transition-colors"
            >
              Add
            </button>
          </form>
        </div>

        <div className="p-4 border-t border-[#E5E5E5] flex justify-end gap-3">
          {incident.status === 'triggered' && (
            <button
              onClick={() => { onStatusChange(incident.id, 'acknowledged'); onClose(); }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-[Sora] text-sm transition-colors"
            >
              Acknowledge
            </button>
          )}
          {incident.status === 'acknowledged' && (
            <button
              onClick={() => { onStatusChange(incident.id, 'resolved'); onClose(); }}
              className="px-4 py-2 bg-[#22C55E] hover:bg-[#16A34A] text-white font-[Sora] text-sm transition-colors"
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
      setCurrentUser(response.data);
      setIsOnCall(response.data.is_on_call);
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

  const handleToggleOnCall = async () => {
    try {
      const response = await userAPI.toggleOnCall();
      setIsOnCall(response.data.is_on_call);
    } catch (err) {
      alert('Failed to toggle on-call status');
    }
  };

  const handleStatusChange = async (incidentId, newStatus) => {
    try {
      await incidentAPI.updateStatus(incidentId, newStatus);
      fetchIncidents();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update status');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      <Sidebar />

      <div className="flex-1 flex">
        {/* Main Content */}
        <div className="flex-1 p-8 overflow-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-[40px] font-bold text-black font-[Sora] tracking-[-2px]">Incidents</h1>
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleOnCall}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium font-[Sora] transition-colors ${
                  isOnCall
                    ? 'bg-[#F0FDF4] text-[#22C55E] border border-[#22C55E]'
                    : 'text-[#999999] border border-[#E5E5E5] hover:border-black hover:text-black'
                }`}
              >
                {isOnCall ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                {isOnCall ? 'On-Call' : 'Off-Duty'}
              </button>
              <button
                onClick={() => { fetchIncidents(); fetchMetrics(); fetchLeaderboard(); }}
                className="w-9 h-9 flex items-center justify-center border border-[#E5E5E5] text-[#999999] hover:text-black hover:border-black transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-[#DC2626] hover:bg-[#B91C1C] text-white px-4 py-2 font-[Sora] text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Incident
              </button>
            </div>
          </div>

          {/* Metrics */}
          {metrics && (
            <div className="grid grid-cols-4 gap-0 border border-[#E5E5E5] mb-8">
              <div className="p-5 border-r border-[#E5E5E5]">
                <p className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-1">Open Incidents</p>
                <p className="text-[32px] font-bold text-black font-[Sora] tracking-[-1px] leading-none">{metrics.open_incidents}</p>
              </div>
              <div className="p-5 border-r border-[#E5E5E5]">
                <p className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-1">Triggered</p>
                <p className="text-[32px] font-bold text-[#DC2626] font-[Sora] tracking-[-1px] leading-none">{metrics.triggered}</p>
              </div>
              <div className="p-5 border-r border-[#E5E5E5]">
                <p className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-1">Acknowledged</p>
                <p className="text-[32px] font-bold text-[#3B82F6] font-[Sora] tracking-[-1px] leading-none">{metrics.acknowledged}</p>
              </div>
              <div className="p-5">
                <p className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider mb-1">Critical Open</p>
                <p className="text-[32px] font-bold text-[#DC2626] font-[Sora] tracking-[-1px] leading-none">{metrics.critical_open}</p>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search incidents..."
                className="w-full border border-[#E5E5E5] py-2.5 pl-10 pr-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black bg-white"
              />
            </div>
            <div className="flex items-center gap-1">
              {['', 'triggered', 'acknowledged', 'resolved'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-2 text-xs font-medium font-[Sora] transition-colors ${
                    statusFilter === status
                      ? 'bg-black text-white'
                      : 'text-[#999999] hover:text-black border border-[#E5E5E5]'
                  }`}
                >
                  {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'All'}
                </button>
              ))}
            </div>
          </div>

          {/* Incident List */}
          <div className="border border-[#E5E5E5] bg-white">
            {loading ? (
              <div className="text-center py-12 text-[#999999] font-[Sora]">Loading incidents...</div>
            ) : incidents.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-8 h-8 mx-auto text-[#22C55E] mb-3" />
                <p className="text-[#999999] font-[Sora] text-sm">No incidents found. All systems operational!</p>
              </div>
            ) : (
              incidents.map((item) => (
                <IncidentRow
                  key={item.Incident.id}
                  incident={item.Incident}
                  ackCount={item.Acknowledgments}
                  onStatusChange={handleStatusChange}
                  onViewDetails={(inc) => setSelectedIncident(inc)}
                />
              ))
            )}
          </div>
        </div>

        {/* Leaderboard Sidebar */}
        <div className="w-64 border-l border-[#E5E5E5] p-6 shrink-0 hidden lg:block">
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="w-4 h-4 text-[#DC2626]" />
            <h3 className="text-xs font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider">Leaderboard</h3>
          </div>

          <div className="space-y-4">
            {leaderboard.slice(0, 5).map((user, idx) => (
              <div key={user.id} className="flex items-center gap-3">
                <span className={`w-6 h-6 flex items-center justify-center text-xs font-bold font-['IBM_Plex_Mono'] ${
                  idx === 0 ? 'bg-black text-white' :
                  idx === 1 ? 'bg-[#333333] text-white' :
                  idx === 2 ? 'bg-[#666666] text-white' :
                  'bg-[#E5E5E5] text-[#666666]'
                }`}>
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-black font-[Sora] truncate">{user.username}</p>
                </div>
                <span className="text-xs text-[#DC2626] font-['IBM_Plex_Mono'] font-medium">{user.xp} XP</span>
              </div>
            ))}
            {leaderboard.length === 0 && (
              <p className="text-sm text-[#999999] font-[Sora]">No data yet</p>
            )}
          </div>

          {currentUser && (
            <div className="mt-6 pt-6 border-t border-[#E5E5E5]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider">Your XP</span>
                <span className="text-sm text-[#DC2626] font-bold font-[Sora]">{currentUser.xp || 0} XP</span>
              </div>
            </div>
          )}
        </div>
      </div>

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
