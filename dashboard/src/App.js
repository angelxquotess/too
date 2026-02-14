import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams, Link } from 'react-router-dom';
import { Sun, Moon, LogOut, Settings, Users, Hash, MessageSquare, Shield, Home, ExternalLink, ChevronRight, Check, X, Bell, Lock, Trash2, User, BarChart3, Ticket, Gift, Star, Zap, DollarSign, Gamepad2, Wrench, Crown, TrendingUp, Award, Clock, Terminal, Bot } from 'lucide-react';
import './index.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Context per autenticazione
const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

// Funzione fetch API
async function api(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  return res.json();
}

// Hook per tema
function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  return { theme, toggle };
}

// ===============================
// COMPONENTI UI
// ===============================

function Navbar({ user, onLogout }) {
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  
  return (
    <nav style={{
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      padding: '16px 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => navigate('/')}>
        <Bot size={32} style={{ color: 'var(--accent-primary)' }} />
        <span style={{ fontSize: '22px', fontWeight: 700, background: 'linear-gradient(135deg, var(--accent-primary), #9b59b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Toothless</span>
        <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--accent-primary)', borderRadius: '12px', color: 'white', fontWeight: 600 }}>v3.0</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={toggle} style={{
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '10px',
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }} data-testid="theme-toggle">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src={user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'} 
              alt={user.username}
              style={{ width: 36, height: 36, borderRadius: '50%', border: '2px solid var(--accent-primary)' }}
            />
            <span style={{ fontWeight: 500 }}>{user.username}</span>
            <button onClick={onLogout} style={{
              background: 'var(--accent-danger)',
              color: 'white',
              borderRadius: '8px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              cursor: 'pointer',
              border: 'none'
            }} data-testid="logout-btn">
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

function Sidebar({ guilds, selectedGuild, onSelect }) {
  return (
    <aside style={{
      width: '280px',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      height: 'calc(100vh - 69px)',
      overflow: 'auto',
      padding: '16px'
    }}>
      <h3 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px', letterSpacing: '1px' }}>
        I tuoi Server
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {guilds.map(guild => (
          <div
            key={guild.id}
            onClick={() => onSelect(guild)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              borderRadius: '10px',
              cursor: 'pointer',
              background: selectedGuild?.id === guild.id ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              color: selectedGuild?.id === guild.id ? 'white' : 'var(--text-primary)',
              transition: 'all 0.2s'
            }}
            data-testid={`guild-${guild.id}`}
          >
            {guild.icon ? (
              <img 
                src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`} 
                alt={guild.name}
                style={{ width: 40, height: 40, borderRadius: '10px' }}
              />
            ) : (
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                background: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '16px'
              }}>
                {guild.name.charAt(0)}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {guild.name}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>
                {guild.hasBot ? '✓ Bot attivo' : 'Bot non presente'}
              </div>
            </div>
            <ChevronRight size={18} style={{ opacity: 0.5 }} />
          </div>
        ))}
      </div>
    </aside>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
      <div 
        onClick={() => onChange(!checked)}
        style={{
          width: '48px',
          height: '26px',
          borderRadius: '13px',
          background: checked ? 'var(--accent-success)' : 'var(--bg-tertiary)',
          border: '1px solid var(--border-color)',
          position: 'relative',
          transition: 'all 0.2s'
        }}
      >
        <div style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          background: 'white',
          position: 'absolute',
          top: '2px',
          left: checked ? '25px' : '3px',
          transition: 'all 0.2s',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }} />
      </div>
      {label && <span style={{ fontWeight: 500 }}>{label}</span>}
    </label>
  );
}

function StatCard({ icon: Icon, title, value, color, trend }) {
  return (
    <div style={{
      background: 'var(--bg-tertiary)',
      padding: '20px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      border: '1px solid var(--border-color)'
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        borderRadius: '12px',
        background: `${color}20`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: color
      }}>
        <Icon size={24} />
      </div>
      <div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{title}</div>
        <div style={{ fontSize: '24px', fontWeight: 700, color: color }}>{value}</div>
      </div>
      {trend && (
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', color: trend > 0 ? '#57F287' : '#ED4245', fontSize: '12px' }}>
          <TrendingUp size={14} />
          {trend > 0 ? '+' : ''}{trend}%
        </div>
      )}
    </div>
  );
}

// ===============================
// PAGINE
// ===============================

// Landing Page
function LandingPage() {
  const [botInfo, setBotInfo] = useState(null);
  const { theme, toggle } = useTheme();
  
  useEffect(() => {
    api('/api/bot/info').then(setBotInfo).catch(console.error);
  }, []);
  
  const handleLogin = async () => {
    const { url } = await api('/api/auth/discord');
    window.location.href = url;
  };
  
  const handleInvite = async () => {
    const { url } = await api('/api/bot/invite');
    window.open(url, '_blank');
  };

  const features = [
    { icon: Shield, title: 'Moderazione', desc: 'Ban, kick, warn, timeout, purge e molto altro', color: '#ED4245' },
    { icon: DollarSign, title: 'Economia', desc: 'Daily, work, crime, shop, banca, slot machine', color: '#FFD700' },
    { icon: Gamepad2, title: 'Fun & Games', desc: '8ball, RPS, trivia, polls, meme, dice', color: '#9B59B6' },
    { icon: Wrench, title: 'Utility', desc: 'Avatar, banner, serverinfo, timestamp, remind', color: '#3498DB' },
    { icon: Ticket, title: 'Ticket System', desc: 'Sistema ticket completo con pannello', color: '#E91E63' },
    { icon: Gift, title: 'Giveaways', desc: 'Crea e gestisci giveaway con timer', color: '#FF69B4' },
    { icon: Star, title: 'Sistema Livelli', desc: 'XP, rank, ruoli automatici per livello', color: '#FFD700' },
    { icon: Bell, title: 'Welcomer', desc: 'Messaggi di benvenuto personalizzati', color: '#57F287' }
  ];
  
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header style={{
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Bot size={36} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontSize: '26px', fontWeight: 700, background: 'linear-gradient(135deg, var(--accent-primary), #9b59b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Toothless</span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={toggle} className="btn btn-secondary" data-testid="landing-theme-toggle">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={handleLogin} className="btn btn-primary" data-testid="login-btn">
            Login con Discord
          </button>
        </div>
      </header>
      
      {/* Hero */}
      <main style={{ padding: '80px 40px', textAlign: 'center', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="animate-fadeIn">
          <div style={{ 
            width: '120px', 
            height: '120px', 
            margin: '0 auto 24px',
            background: 'linear-gradient(135deg, var(--accent-primary), #9b59b6)',
            borderRadius: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 20px 60px rgba(88, 101, 242, 0.3)'
          }}>
            <Bot size={60} style={{ color: 'white' }} />
          </div>
          <h1 style={{ fontSize: '56px', fontWeight: 700, marginBottom: '20px', background: 'linear-gradient(135deg, var(--accent-primary), #9b59b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Toothless Bot v3.0
          </h1>
          <p style={{ fontSize: '20px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.8 }}>
            Il bot Discord più completo con <strong>50+ comandi</strong>
          </p>
          <p style={{ fontSize: '16px', color: 'var(--text-muted)', marginBottom: '40px' }}>
            Moderazione • Economia • Livelli • Fun • Tickets • Giveaways • Dashboard
          </p>
          
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={handleInvite} className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '16px' }} data-testid="invite-btn">
              <ExternalLink size={20} />
              Aggiungi al Server
            </button>
            <button onClick={handleLogin} className="btn btn-secondary" style={{ padding: '16px 32px', fontSize: '16px' }} data-testid="dashboard-btn">
              <Settings size={20} />
              Apri Dashboard
            </button>
          </div>
        </div>
        
        {/* Stats */}
        {botInfo && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginTop: '60px' }} className="animate-fadeIn">
            <StatCard icon={Home} title="Server" value={botInfo.guilds} color="var(--accent-primary)" />
            <StatCard icon={Users} title="Utenti" value={botInfo.users?.toLocaleString()} color="var(--accent-success)" />
            <StatCard icon={Terminal} title="Comandi" value={botInfo.commands || '50+'} color="var(--accent-warning)" />
            <StatCard icon={Clock} title="Uptime" value={botInfo.uptime ? Math.floor(botInfo.uptime / 3600000) + 'h' : 'N/A'} color="#9B59B6" />
          </div>
        )}
        
        {/* Features */}
        <h2 style={{ fontSize: '32px', fontWeight: 700, marginTop: '80px', marginBottom: '40px' }}>
          Funzionalità
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {features.map((feat, i) => (
            <div key={i} className="card animate-fadeIn" style={{ animationDelay: `${i * 0.05}s`, textAlign: 'left' }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                borderRadius: '12px', 
                background: `${feat.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <feat.icon size={24} style={{ color: feat.color }} />
              </div>
              <h3 style={{ marginBottom: '8px', fontSize: '18px' }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{feat.desc}</p>
            </div>
          ))}
        </div>

        {/* Command Categories */}
        <h2 style={{ fontSize: '32px', fontWeight: 700, marginTop: '80px', marginBottom: '40px' }}>
          Categorie Comandi
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          {[
            { name: 'Moderazione', count: 11, color: '#ED4245' },
            { name: 'Economia', count: 12, color: '#FFD700' },
            { name: 'Fun', count: 12, color: '#9B59B6' },
            { name: 'Utility', count: 13, color: '#3498DB' },
            { name: 'Tickets', count: 5, color: '#E91E63' },
            { name: 'Giveaway', count: 3, color: '#FF69B4' },
            { name: 'Livelli', count: 5, color: '#FFD700' },
            { name: 'Admin', count: 8, color: '#2C3E50' }
          ].map((cat, i) => (
            <div key={i} style={{
              padding: '12px 20px',
              background: `${cat.color}20`,
              borderRadius: '20px',
              border: `1px solid ${cat.color}40`,
              color: cat.color,
              fontWeight: 600,
              fontSize: '14px'
            }}>
              {cat.name} ({cat.count})
            </div>
          ))}
        </div>
      </main>
      
      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '40px', borderTop: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
        <p>Toothless Bot v3.0.0 © {new Date().getFullYear()}</p>
        <p style={{ marginTop: '8px', fontSize: '14px' }}>Made with ❤️ • 50+ Comandi • Dashboard Completa</p>
      </footer>
    </div>
  );
}

// Callback OAuth
function CallbackPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
      api('/api/auth/callback', {
        method: 'POST',
        body: JSON.stringify({ code })
      }).then(data => {
        if (data.user) {
          login(data);
          navigate('/dashboard');
        } else {
          navigate('/');
        }
      }).catch(() => navigate('/'));
    } else {
      navigate('/');
    }
  }, [navigate, login]);
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '16px' }}>
      <div className="spinner" />
      <p style={{ color: 'var(--text-secondary)' }}>Autenticazione in corso...</p>
    </div>
  );
}

// Dashboard
function DashboardPage() {
  const { user, guilds, logout } = useAuth();
  const [selectedGuild, setSelectedGuild] = useState(null);
  const [guildData, setGuildData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [saveStatus, setSaveStatus] = useState(null);
  const navigate = useNavigate();
  
  // Form states
  const [welcomerForm, setWelcomerForm] = useState({
    enabled: false,
    channelId: '',
    message: '',
    embedTitle: '',
    embedDescription: '',
    embedColor: '#5865F2',
    roleId: '',
    leaveEnabled: false,
    leaveMessage: ''
  });
  
  const [logForm, setLogForm] = useState({
    enabled: false,
    channelId: ''
  });

  const [ticketForm, setTicketForm] = useState({
    enabled: false,
    categoryId: '',
    supportRoleId: '',
    welcomeMessage: ''
  });

  const [levelForm, setLevelForm] = useState({
    enabled: false,
    announceChannelId: '',
    xpMin: 15,
    xpMax: 25
  });
  
  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);
  
  useEffect(() => {
    if (selectedGuild) {
      setLoading(true);
      api(`/api/guild/${selectedGuild.id}`)
        .then(data => {
          setGuildData(data);
          
          // Popola form welcomer
          if (data.settings?.welcome) {
            const w = data.settings.welcome;
            setWelcomerForm({
              enabled: w.enabled || false,
              channelId: w.channelId || '',
              message: w.message || '',
              embedTitle: w.embed?.title || '',
              embedDescription: w.embed?.description || '',
              embedColor: w.embed?.color || '#5865F2',
              roleId: w.roleId || '',
              leaveEnabled: w.leaveEnabled || false,
              leaveMessage: w.leaveMessage || ''
            });
          }
          
          // Popola form log
          if (data.settings?.log) {
            setLogForm({
              enabled: data.settings.log.enabled || false,
              channelId: data.settings.log.channelId || ''
            });
          }

          // Popola form ticket
          if (data.settings?.tickets) {
            setTicketForm({
              enabled: data.settings.tickets.enabled || false,
              categoryId: data.settings.tickets.categoryId || '',
              supportRoleId: data.settings.tickets.supportRoleId || '',
              welcomeMessage: data.settings.tickets.welcomeMessage || ''
            });
          }

          // Popola form levels
          if (data.settings?.levels) {
            setLevelForm({
              enabled: data.settings.levels.enabled || false,
              announceChannelId: data.settings.levels.announceChannelId || '',
              xpMin: data.settings.levels.xpPerMessage?.min || 15,
              xpMax: data.settings.levels.xpPerMessage?.max || 25
            });
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [selectedGuild]);

  const saveSettings = async (endpoint, data) => {
    setSaveStatus('saving');
    try {
      await api(`/api/guild/${selectedGuild.id}/${endpoint}`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (e) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 2000);
    }
  };
  
  const saveWelcomer = () => saveSettings('welcomer', {
    enabled: welcomerForm.enabled,
    channelId: welcomerForm.channelId,
    message: welcomerForm.message,
    embed: welcomerForm.embedTitle ? {
      title: welcomerForm.embedTitle,
      description: welcomerForm.embedDescription,
      color: welcomerForm.embedColor
    } : null,
    roleId: welcomerForm.roleId,
    leaveEnabled: welcomerForm.leaveEnabled,
    leaveMessage: welcomerForm.leaveMessage
  });
  
  const saveLogSettings = () => saveSettings('log', logForm);
  const saveTicketSettings = () => saveSettings('tickets', ticketForm);
  const saveLevelSettings = () => saveSettings('levels', {
    enabled: levelForm.enabled,
    announceChannelId: levelForm.announceChannelId,
    xpPerMessage: { min: levelForm.xpMin, max: levelForm.xpMax }
  });
  
  if (!user) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'welcomer', label: 'Welcomer', icon: Bell },
    { id: 'log', label: 'Log', icon: MessageSquare },
    { id: 'tickets', label: 'Tickets', icon: Ticket },
    { id: 'levels', label: 'Livelli', icon: Star }
  ];
  
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar user={user} onLogout={logout} />
      
      <div style={{ display: 'flex' }}>
        <Sidebar guilds={guilds} selectedGuild={selectedGuild} onSelect={setSelectedGuild} />
        
        <main style={{ flex: 1, padding: '32px', overflow: 'auto' }}>
          {!selectedGuild ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
              <Settings size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
              <h2 style={{ marginBottom: '8px', color: 'var(--text-primary)' }}>Seleziona un Server</h2>
              <p>Scegli un server dalla sidebar per gestire le impostazioni.</p>
            </div>
          ) : loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
              <div className="spinner" />
            </div>
          ) : guildData && (
            <div className="animate-fadeIn">
              {/* Header Server */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                {guildData.icon ? (
                  <img src={guildData.icon} alt="" style={{ width: 64, height: 64, borderRadius: '16px' }} />
                ) : (
                  <div style={{ width: 64, height: 64, borderRadius: '16px', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 700 }}>
                    {guildData.name?.charAt(0)}
                  </div>
                )}
                <div>
                  <h1 style={{ fontSize: '28px', fontWeight: 700 }}>{guildData.name}</h1>
                  <p style={{ color: 'var(--text-muted)' }}>{guildData.memberCount} membri • {guildData.channels?.length || 0} canali</p>
                </div>
              </div>
              
              {/* Tabs */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', flexWrap: 'wrap' }}>
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      background: activeTab === tab.id ? 'var(--accent-primary)' : 'transparent',
                      color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                      fontWeight: 500,
                      transition: 'all 0.2s',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                    data-testid={`tab-${tab.id}`}
                  >
                    <tab.icon size={18} />
                    {tab.label}
                  </button>
                ))}
              </div>
              
              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                    <StatCard icon={Users} title="Membri" value={guildData.memberCount} color="var(--accent-primary)" />
                    <StatCard icon={Hash} title="Canali" value={guildData.channels?.length || 0} color="var(--accent-success)" />
                    <StatCard icon={Crown} title="Ruoli" value={guildData.roles?.length || 0} color="var(--accent-warning)" />
                    <StatCard icon={Award} title="Categorie" value={guildData.categories?.length || 0} color="#9B59B6" />
                  </div>

                  <div className="card">
                    <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>📊 Stato Configurazioni</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                      {[
                        { name: 'Welcomer', enabled: guildData.settings?.welcome?.enabled, icon: Bell },
                        { name: 'Log', enabled: guildData.settings?.log?.enabled, icon: MessageSquare },
                        { name: 'Tickets', enabled: guildData.settings?.tickets?.enabled, icon: Ticket },
                        { name: 'Livelli', enabled: guildData.settings?.levels?.enabled, icon: Star }
                      ].map((item, i) => (
                        <div key={i} style={{
                          padding: '16px',
                          background: 'var(--bg-tertiary)',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px'
                        }}>
                          <item.icon size={20} style={{ color: item.enabled ? '#57F287' : 'var(--text-muted)' }} />
                          <span>{item.name}</span>
                          <span style={{ 
                            marginLeft: 'auto',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            background: item.enabled ? '#57F28720' : 'var(--bg-secondary)',
                            color: item.enabled ? '#57F287' : 'var(--text-muted)'
                          }}>
                            {item.enabled ? 'Attivo' : 'Disattivo'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'welcomer' && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '20px' }}>🎉 Configurazione Welcomer</h2>
                    <Toggle checked={welcomerForm.enabled} onChange={v => setWelcomerForm(f => ({ ...f, enabled: v }))} label="Attivo" />
                  </div>
                  
                  <div style={{ display: 'grid', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Canale Benvenuto</label>
                      <select 
                        value={welcomerForm.channelId} 
                        onChange={e => setWelcomerForm(f => ({ ...f, channelId: e.target.value }))}
                        style={{ width: '100%' }}
                        data-testid="welcomer-channel"
                      >
                        <option value="">Seleziona canale...</option>
                        {guildData.channels?.map(ch => (
                          <option key={ch.id} value={ch.id}>#{ch.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Messaggio Semplice</label>
                      <input 
                        type="text"
                        placeholder="{user} benvenuto in {server}! Siamo ora {memberCount} membri!"
                        value={welcomerForm.message}
                        onChange={e => setWelcomerForm(f => ({ ...f, message: e.target.value }))}
                        style={{ width: '100%' }}
                        data-testid="welcomer-message"
                      />
                      <small style={{ color: 'var(--text-muted)' }}>Variabili: {'{user}'} {'{server}'} {'{memberCount}'}</small>
                    </div>
                    
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                      <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>✨ Embed Personalizzato</h3>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Titolo</label>
                          <input 
                            type="text"
                            placeholder="Benvenuto {user}!"
                            value={welcomerForm.embedTitle}
                            onChange={e => setWelcomerForm(f => ({ ...f, embedTitle: e.target.value }))}
                            style={{ width: '100%' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Colore</label>
                          <input 
                            type="color"
                            value={welcomerForm.embedColor}
                            onChange={e => setWelcomerForm(f => ({ ...f, embedColor: e.target.value }))}
                            style={{ width: '100%', height: '42px', padding: '4px' }}
                          />
                        </div>
                      </div>
                      
                      <div style={{ marginTop: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Descrizione</label>
                        <textarea 
                          placeholder="Benvenuto nel server {server}! Siamo felici di averti qui."
                          value={welcomerForm.embedDescription}
                          onChange={e => setWelcomerForm(f => ({ ...f, embedDescription: e.target.value }))}
                          style={{ width: '100%', minHeight: '100px', resize: 'vertical' }}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Ruolo Automatico</label>
                      <select 
                        value={welcomerForm.roleId}
                        onChange={e => setWelcomerForm(f => ({ ...f, roleId: e.target.value }))}
                        style={{ width: '100%' }}
                        data-testid="welcomer-role"
                      >
                        <option value="">Nessun ruolo</option>
                        {guildData.roles?.map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '16px' }}>👋 Messaggio di Uscita</h3>
                        <Toggle checked={welcomerForm.leaveEnabled} onChange={v => setWelcomerForm(f => ({ ...f, leaveEnabled: v }))} />
                      </div>
                      <input 
                        type="text"
                        placeholder="👋 {user} ha lasciato il server."
                        value={welcomerForm.leaveMessage}
                        onChange={e => setWelcomerForm(f => ({ ...f, leaveMessage: e.target.value }))}
                        style={{ width: '100%' }}
                        disabled={!welcomerForm.leaveEnabled}
                      />
                    </div>
                    
                    <button onClick={saveWelcomer} className="btn btn-primary" style={{ marginTop: '8px' }} data-testid="save-welcomer">
                      {saveStatus === 'saving' ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> :
                       saveStatus === 'success' ? <><Check size={18} /> Salvato!</> :
                       saveStatus === 'error' ? <><X size={18} /> Errore</> :
                       'Salva Impostazioni'}
                    </button>
                  </div>
                </div>
              )}
              
              {activeTab === 'log' && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '20px' }}>📋 Configurazione Log</h2>
                    <Toggle checked={logForm.enabled} onChange={v => setLogForm(f => ({ ...f, enabled: v }))} label="Attivo" />
                  </div>
                  
                  <div style={{ display: 'grid', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Canale Log</label>
                      <select 
                        value={logForm.channelId}
                        onChange={e => setLogForm(f => ({ ...f, channelId: e.target.value }))}
                        style={{ width: '100%' }}
                        data-testid="log-channel"
                      >
                        <option value="">Seleziona canale...</option>
                        {guildData.channels?.map(ch => (
                          <option key={ch.id} value={ch.id}>#{ch.name}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '12px' }}>📝 Eventi Loggati:</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {['Ban', 'Kick', 'Warn', 'Timeout', 'Purge', 'Unban'].map(event => (
                          <span key={event} style={{
                            padding: '4px 12px',
                            background: 'var(--bg-secondary)',
                            borderRadius: '4px',
                            fontSize: '13px'
                          }}>{event}</span>
                        ))}
                      </div>
                    </div>
                    
                    <button onClick={saveLogSettings} className="btn btn-primary" data-testid="save-log">
                      {saveStatus === 'saving' ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> :
                       saveStatus === 'success' ? <><Check size={18} /> Salvato!</> :
                       'Salva Impostazioni'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'tickets' && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '20px' }}>🎫 Sistema Ticket</h2>
                    <Toggle checked={ticketForm.enabled} onChange={v => setTicketForm(f => ({ ...f, enabled: v }))} label="Attivo" />
                  </div>
                  
                  <div style={{ display: 'grid', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Categoria Ticket</label>
                      <select 
                        value={ticketForm.categoryId}
                        onChange={e => setTicketForm(f => ({ ...f, categoryId: e.target.value }))}
                        style={{ width: '100%' }}
                      >
                        <option value="">Seleziona categoria...</option>
                        {guildData.categories?.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Ruolo Supporto</label>
                      <select 
                        value={ticketForm.supportRoleId}
                        onChange={e => setTicketForm(f => ({ ...f, supportRoleId: e.target.value }))}
                        style={{ width: '100%' }}
                      >
                        <option value="">Seleziona ruolo...</option>
                        {guildData.roles?.map(r => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Messaggio Benvenuto Ticket</label>
                      <textarea 
                        placeholder="Il nostro team ti risponderà a breve! Descrivi il tuo problema."
                        value={ticketForm.welcomeMessage}
                        onChange={e => setTicketForm(f => ({ ...f, welcomeMessage: e.target.value }))}
                        style={{ width: '100%', minHeight: '80px', resize: 'vertical' }}
                      />
                    </div>

                    <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '8px' }}>💡 Come Usare:</h4>
                      <ol style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                        <li>Configura le impostazioni qui sopra</li>
                        <li>Usa <code>/ticket panel</code> nel canale desiderato</li>
                        <li>Gli utenti potranno aprire ticket cliccando il bottone</li>
                      </ol>
                    </div>
                    
                    <button onClick={saveTicketSettings} className="btn btn-primary">
                      {saveStatus === 'saving' ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> :
                       saveStatus === 'success' ? <><Check size={18} /> Salvato!</> :
                       'Salva Impostazioni'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'levels' && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '20px' }}>⭐ Sistema Livelli</h2>
                    <Toggle checked={levelForm.enabled} onChange={v => setLevelForm(f => ({ ...f, enabled: v }))} label="Attivo" />
                  </div>
                  
                  <div style={{ display: 'grid', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Canale Annunci Level Up</label>
                      <select 
                        value={levelForm.announceChannelId}
                        onChange={e => setLevelForm(f => ({ ...f, announceChannelId: e.target.value }))}
                        style={{ width: '100%' }}
                      >
                        <option value="">Canale dove viene scritto il messaggio</option>
                        {guildData.channels?.map(ch => (
                          <option key={ch.id} value={ch.id}>#{ch.name}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>XP Minimo per Messaggio</label>
                        <input 
                          type="number"
                          min="1"
                          max="100"
                          value={levelForm.xpMin}
                          onChange={e => setLevelForm(f => ({ ...f, xpMin: parseInt(e.target.value) }))}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>XP Massimo per Messaggio</label>
                        <input 
                          type="number"
                          min="1"
                          max="100"
                          value={levelForm.xpMax}
                          onChange={e => setLevelForm(f => ({ ...f, xpMax: parseInt(e.target.value) }))}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>

                    <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '8px' }}>📊 Comandi Livelli:</h4>
                      <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                        <li><code>/rank</code> - Mostra il tuo livello</li>
                        <li><code>/leaderboard livelli</code> - Classifica livelli</li>
                        <li><code>/xpsettings role</code> - Assegna ruoli per livello</li>
                      </ul>
                    </div>
                    
                    <button onClick={saveLevelSettings} className="btn btn-primary">
                      {saveStatus === 'saving' ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> :
                       saveStatus === 'success' ? <><Check size={18} /> Salvato!</> :
                       'Salva Impostazioni'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// ===============================
// APP PRINCIPALE
// ===============================

function App() {
  const [authState, setAuthState] = useState(() => {
    const saved = localStorage.getItem('toothless_auth');
    return saved ? JSON.parse(saved) : { user: null, guilds: [] };
  });
  
  const login = (data) => {
    const state = { user: data.user, guilds: data.guilds };
    localStorage.setItem('toothless_auth', JSON.stringify(state));
    setAuthState(state);
  };
  
  const logout = () => {
    localStorage.removeItem('toothless_auth');
    setAuthState({ user: null, guilds: [] });
    window.location.href = '/';
  };
  
  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/callback" element={<CallbackPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
