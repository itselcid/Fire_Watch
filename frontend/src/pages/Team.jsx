import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, messageAPI } from '../services/api';
import Sidebar from '../components/Sidebar';
import {
  Users,
  Search,
  MessageSquare,
  Send,
  ArrowLeft,
  Bell,
  BellOff,
  Circle,
  X,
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
    <div className="border border-[#E5E5E5] bg-white p-5 hover:border-black transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-black flex items-center justify-center text-white font-semibold text-sm font-[Sora]">
              {member.username.charAt(0).toUpperCase()}
            </div>
            {member.is_on_call && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#22C55E] border-2 border-white" />
            )}
          </div>
          <div>
            <h3 className="font-medium text-black font-[Sora] text-sm">{member.username}</h3>
            <p className="text-xs text-[#999999] font-[Sora]">{member.email}</p>
          </div>
        </div>
        {member.is_on_call && (
          <span className="flex items-center gap-1 text-[10px] font-medium bg-[#F0FDF4] text-[#22C55E] px-2 py-1 font-['IBM_Plex_Mono'] uppercase tracking-wider">
            <Circle className="w-1.5 h-1.5 fill-current" />
            On-Call
          </span>
        )}
      </div>
      <button
        onClick={() => onMessage(member)}
        className="w-full flex items-center justify-center gap-2 border border-[#E5E5E5] hover:border-black text-[#666666] hover:text-black py-2 font-[Sora] text-xs font-medium transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        Message
      </button>
    </div>
  );
}

function ConversationItem({ conversation, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 text-left transition-colors ${
        isSelected
          ? 'bg-[#FEF2F2] border-l-2 border-l-[#DC2626]'
          : 'hover:bg-[#F5F5F5] border-l-2 border-l-transparent'
      }`}
    >
      <div className="relative">
        <div className="w-9 h-9 bg-black flex items-center justify-center text-white font-semibold text-xs font-[Sora]">
          {conversation.user.username.charAt(0).toUpperCase()}
        </div>
        {conversation.unread_count > 0 && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#DC2626] flex items-center justify-center text-[10px] text-white font-bold">
            {conversation.unread_count}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-black text-sm font-[Sora] truncate">{conversation.user.username}</h4>
          <span className="text-[10px] text-[#999999] font-['IBM_Plex_Mono']">{getTimeAgo(conversation.last_message_time)}</span>
        </div>
        <p className="text-xs text-[#999999] font-[Sora] truncate">{conversation.last_message}</p>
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
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E5E5E5]">
        <button
          onClick={onClose}
          className="lg:hidden p-1 text-[#999999] hover:text-black"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="w-8 h-8 bg-black flex items-center justify-center text-white font-semibold text-xs font-[Sora]">
          {selectedUser.username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="font-medium text-black text-sm font-[Sora]">{selectedUser.username}</h3>
          <p className="text-[10px] text-[#999999] font-['IBM_Plex_Mono']">{selectedUser.email}</p>
        </div>
        <button
          onClick={onClose}
          className="hidden lg:block p-1 text-[#999999] hover:text-black"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {loading ? (
          <div className="text-center text-[#999999] font-[Sora] text-sm py-8">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-[#999999] py-8">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-[Sora] text-sm">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] px-4 py-2.5 ${
                  msg.sender_id === currentUserId
                    ? 'bg-[#DC2626] text-white'
                    : 'bg-[#F5F5F5] text-black'
                }`}
              >
                <p className="text-sm font-[Sora]">{msg.content}</p>
                <p className={`text-[10px] mt-1 font-['IBM_Plex_Mono'] ${
                  msg.sender_id === currentUserId ? 'text-red-200' : 'text-[#999999]'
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
      <form onSubmit={handleSend} className="px-5 py-4 border-t border-[#E5E5E5]">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border border-[#E5E5E5] py-2.5 px-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black bg-white"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="px-4 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-[#E5E5E5] disabled:text-[#999999] text-white transition-colors"
          >
            <Send className="w-4 h-4" />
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
      setCurrentUser(response.data);
      setIsOnCall(response.data.is_on_call);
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
    <div className="min-h-screen bg-[#FAFAFA] flex">
      <Sidebar />

      <div className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-[40px] font-bold text-black font-[Sora] tracking-[-2px]">Team</h1>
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
        </div>

        {/* Tabs */}
        <div className="flex gap-0 mb-8 border-b border-[#E5E5E5]">
          <button
            onClick={() => setActiveTab('team')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium font-[Sora] transition-colors border-b-2 -mb-px ${
              activeTab === 'team'
                ? 'border-b-[#DC2626] text-black'
                : 'border-b-transparent text-[#999999] hover:text-black'
            }`}
          >
            <Users className="w-4 h-4" />
            Team Directory
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium font-[Sora] transition-colors border-b-2 -mb-px relative ${
              activeTab === 'messages'
                ? 'border-b-[#DC2626] text-black'
                : 'border-b-transparent text-[#999999] hover:text-black'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Messages
            {unreadCount > 0 && (
              <span className="ml-1 min-w-[18px] h-[18px] bg-[#DC2626] flex items-center justify-center text-[10px] text-white font-bold px-1">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'team' && (
          <>
            {/* Search */}
            <div className="flex items-center gap-3 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search teammates..."
                  className="w-full border border-[#E5E5E5] py-2.5 pl-10 pr-4 text-black font-[Sora] text-sm placeholder-[#CCCCCC] focus:outline-none focus:border-black bg-white"
                />
              </div>
            </div>

            {/* Team Grid */}
            {loading ? (
              <div className="text-center py-12 text-[#999999] font-[Sora]">Loading team members...</div>
            ) : team.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-10 h-10 mx-auto text-[#E5E5E5] mb-3" />
                <p className="text-[#999999] font-[Sora] text-sm">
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
          <div className="border border-[#E5E5E5] bg-white overflow-hidden h-[calc(100vh-260px)]">
            <div className="flex h-full">
              {/* Conversations List */}
              <div className={`w-full lg:w-72 border-r border-[#E5E5E5] flex flex-col ${selectedUser ? 'hidden lg:flex' : ''}`}>
                <div className="px-5 py-4 border-b border-[#E5E5E5]">
                  <h2 className="text-xs font-medium text-[#999999] font-['IBM_Plex_Mono'] uppercase tracking-wider">Conversations</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {conversations.length === 0 ? (
                    <div className="text-center py-8 text-[#999999]">
                      <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p className="font-[Sora] text-sm">No conversations yet</p>
                      <p className="text-xs font-[Sora] mt-1">Start by messaging a teammate!</p>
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
                  <div className="flex-1 flex items-center justify-center text-[#999999]">
                    <div className="text-center">
                      <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="font-[Sora] text-sm">Select a conversation to start messaging</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
