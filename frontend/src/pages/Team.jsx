import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, messageAPI } from '../services/api';
import {
  Flame,
  Users,
  Search,
  MessageSquare,
  Send,
  ArrowLeft,
  LogOut,
  Bell,
  BellOff,
  Phone,
  Mail,
  Circle,
  X,
  LayoutDashboard,
} from 'lucide-react';

function getTimeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function TeamMemberCard({ member, onMessage }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:border-slate-600 transition-all">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {member.username.charAt(0).toUpperCase()}
            </div>
            {member.is_on_call && (
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-800" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-white">{member.username}</h3>
            <p className="text-sm text-slate-400">{member.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {member.is_on_call && (
            <span className="flex items-center gap-1 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
              <Circle className="w-2 h-2 fill-current" />
              On-Call
            </span>
          )}
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onMessage(member)}
          className="flex-1 flex items-center justify-center gap-2 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 py-2 rounded-lg transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          Message
        </button>
      </div>
    </div>
  );
}

function ConversationItem({ conversation, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
        isSelected
          ? 'bg-orange-500/20 border border-orange-500/50'
          : 'bg-slate-800/50 hover:bg-slate-700/50 border border-transparent'
      }`}
    >
      <div className="relative">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
          {conversation.user.username.charAt(0).toUpperCase()}
        </div>
        {conversation.unread_count > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
            {conversation.unread_count}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-white truncate">{conversation.user.username}</h4>
          <span className="text-xs text-slate-500">{getTimeAgo(conversation.last_message_time)}</span>
        </div>
        <p className="text-sm text-slate-400 truncate">{conversation.last_message}</p>
      </div>
    </button>
  );
}

function ChatWindow({ selectedUser, onClose, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      try {
        const response = await messageAPI.getConversation(selectedUser.id);
        setMessages(response.data);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [selectedUser.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      await messageAPI.send(selectedUser.id, newMessage.trim());
      setNewMessage('');
      const response = await messageAPI.getConversation(selectedUser.id);
      setMessages(response.data);
    } catch (err) {
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-700">
        <button
          onClick={onClose}
          className="lg:hidden p-2 text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-semibold">
          {selectedUser.username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-white">{selectedUser.username}</h3>
          <p className="text-sm text-slate-400">{selectedUser.email}</p>
        </div>
        <button
          onClick={onClose}
          className="hidden lg:block p-2 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="text-center text-slate-400 py-8">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-slate-400 py-8">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                  msg.sender_id === currentUserId
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-700 text-white'
                }`}
              >
                <p>{msg.content}</p>
                <p className={`text-xs mt-1 ${
                  msg.sender_id === currentUserId ? 'text-orange-200' : 'text-slate-400'
                }`}>
                  {getTimeAgo(msg.created_at)}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-slate-800 border border-slate-600 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-600 text-white rounded-lg transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Team() {
  const [activeTab, setActiveTab] = useState('team');
  const [team, setTeam] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOnCall, setIsOnCall] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchTeam = async () => {
    try {
      const response = await userAPI.getTeam(search);
      setTeam(response.data);
    } catch (err) {
      console.error('Failed to fetch team:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await messageAPI.getConversations();
      setConversations(response.data);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await messageAPI.getUnreadCount();
      setUnreadCount(response.data.unread_count);
    } catch (err) {
      console.error('Failed to fetch unread count');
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
    fetchUserStatus();
    fetchConversations();
    fetchUnreadCount();
  }, []);

  useEffect(() => {
    fetchTeam();
  }, [search]);

  useEffect(() => {
    if (activeTab === 'messages') {
      fetchConversations();
    }
  }, [activeTab]);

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

  const handleSelectConversation = (conv) => {
    setSelectedUser(conv.user);
    fetchUnreadCount();
  };

  const handleCloseChat = () => {
    setSelectedUser(null);
    fetchConversations();
    fetchUnreadCount();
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
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-slate-700/50 text-slate-400 border border-slate-600 hover:text-white hover:border-slate-500 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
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
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('team')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'team'
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            Team Directory
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors relative ${
              activeTab === 'messages'
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white border border-slate-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Messages
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'team' && (
          <>
            {/* Search */}
            <div className="relative max-w-md mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teammates..."
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Team Grid */}
            {loading ? (
              <div className="text-center py-12 text-slate-400">Loading team members...</div>
            ) : team.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto text-slate-600 mb-4" />
                <p className="text-slate-400">
                  {search ? 'No teammates match your search' : 'No teammates found in your organization'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {team.map((member) => (
                  <TeamMemberCard
                    key={member.id}
                    member={member}
                    onMessage={(user) => {
                      setSelectedUser(user);
                      setActiveTab('messages');
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'messages' && (
          <div className="bg-slate-800/30 border border-slate-700 rounded-xl overflow-hidden h-[calc(100vh-220px)]">
            <div className="flex h-full">
              {/* Conversations List */}
              <div className={`w-full lg:w-80 border-r border-slate-700 flex flex-col ${selectedUser ? 'hidden lg:flex' : ''}`}>
                <div className="p-4 border-b border-slate-700">
                  <h2 className="font-semibold text-white">Conversations</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {conversations.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No conversations yet</p>
                      <p className="text-sm mt-1">Start by messaging a teammate!</p>
                    </div>
                  ) : (
                    conversations.map((conv) => (
                      <ConversationItem
                        key={conv.user.id}
                        conversation={conv}
                        isSelected={selectedUser?.id === conv.user.id}
                        onClick={() => handleSelectConversation(conv)}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Chat Window */}
              <div className={`flex-1 ${selectedUser ? '' : 'hidden lg:flex'}`}>
                {selectedUser ? (
                  <ChatWindow
                    selectedUser={selectedUser}
                    onClose={handleCloseChat}
                    currentUserId={currentUser?.id}
                  />
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-400">
                    <div className="text-center">
                      <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p>Select a conversation to start messaging</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
