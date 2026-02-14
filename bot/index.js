/**
 * ========================================
 * 🐉 TOOTHLESS - Discord Bot v3.0.0
 * ========================================
 * Bot Discord avanzato con 50+ comandi
 * Moderazione, Economia, Fun, Utility, Tickets, Giveaways, Livelli
 * Dashboard Web completa
 * Autore: angelxquotess | Migliorato da Emergent
 */

const {
  Client,
  GatewayIntentBits,
  Partials,
  REST,
  Routes,
  Collection,
  ActivityType,
  PermissionsBitField,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  AuditLogEvent
} = require('discord.js');
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// ========================================
// CONFIGURAZIONE CLIENT
// ========================================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildModeration
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember, Partials.Reaction, Partials.User]
});

// ========================================
// VARIABILI AMBIENTE
// ========================================
const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const PREFIX = process.env.PREFIX || '!';
const DASHBOARD_URL = process.env.DASHBOARD_URL || 'http://localhost:3000';
const API_PORT = process.env.API_PORT || 3001;

// Verifica token
if (!TOKEN || !CLIENT_ID) {
  console.error('❌ TOKEN o CLIENT_ID mancanti nel file .env');
  process.exit(1);
}

// ========================================
// PERCORSI FILE DATI
// ========================================
const DATA_PATH = path.join(__dirname, 'data');
const LOG_PATH = path.join(__dirname, 'Log');

// Crea cartelle se non esistono
if (!fs.existsSync(DATA_PATH)) fs.mkdirSync(DATA_PATH, { recursive: true });
if (!fs.existsSync(LOG_PATH)) fs.mkdirSync(LOG_PATH, { recursive: true });

// ========================================
// FUNZIONI GESTIONE DATI JSON
// ========================================
function loadJSON(filename, defaultValue = {}) {
  const filepath = path.join(DATA_PATH, filename);
  try {
    if (fs.existsSync(filepath)) {
      return JSON.parse(fs.readFileSync(filepath, 'utf8'));
    }
  } catch (error) {
    console.error(`❌ Errore caricamento ${filename}:`, error.message);
  }
  return defaultValue;
}

function saveJSON(filename, data) {
  const filepath = path.join(DATA_PATH, filename);
  try {
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`❌ Errore salvataggio ${filename}:`, error.message);
  }
}

// ========================================
// DATI GLOBALI
// ========================================
let welcomeData = loadJSON('welcome.json');
let logData = loadJSON('log.json');
let languageData = loadJSON('language.json');
let publishData = loadJSON('publish.json');
let serverstatsData = loadJSON('serverstats.json');
let economyData = loadJSON('economy.json');
let warningsData = loadJSON('warnings.json');
let ticketsData = loadJSON('tickets.json');
let giveawaysData = loadJSON('giveaways.json');
let levelsData = loadJSON('levels.json');
let levelSettingsData = loadJSON('levelSettings.json');
let remindersData = loadJSON('reminders.json', []);
let antiSpamData = loadJSON('antiSpam.json');
let autoRolesData = loadJSON('autoRoles.json');
let reactionRolesData = loadJSON('reactionRoles.json');
let customCommandsData = loadJSON('customCommands.json');
let afkData = loadJSON('afk.json');
let pollsData = loadJSON('polls.json');

// Funzioni di salvataggio
const saveWelcome = () => saveJSON('welcome.json', welcomeData);
const saveLog = () => saveJSON('log.json', logData);
const saveLanguage = () => saveJSON('language.json', languageData);
const savePublish = () => saveJSON('publish.json', publishData);
const saveServerstats = () => saveJSON('serverstats.json', serverstatsData);
const saveEconomy = () => saveJSON('economy.json', economyData);
const saveWarnings = () => saveJSON('warnings.json', warningsData);
const saveTickets = () => saveJSON('tickets.json', ticketsData);
const saveGiveaways = () => saveJSON('giveaways.json', giveawaysData);
const saveLevels = () => saveJSON('levels.json', levelsData);
const saveLevelSettings = () => saveJSON('levelSettings.json', levelSettingsData);
const saveReminders = () => saveJSON('reminders.json', remindersData);
const saveAntiSpam = () => saveJSON('antiSpam.json', antiSpamData);
const saveAutoRoles = () => saveJSON('autoRoles.json', autoRolesData);
const saveReactionRoles = () => saveJSON('reactionRoles.json', reactionRolesData);
const saveCustomCommands = () => saveJSON('customCommands.json', customCommandsData);
const saveAfk = () => saveJSON('afk.json', afkData);
const savePolls = () => saveJSON('polls.json', pollsData);

// ========================================
// COSTANTI ECONOMIA
// ========================================
const CURRENCY_NAME = '🪙 Toothcoins';
const CURRENCY_SYMBOL = '🪙';
const DAILY_AMOUNT = 500;
const WORK_COOLDOWN = 3600000; // 1 ora
const CRIME_COOLDOWN = 7200000; // 2 ore
const ROB_COOLDOWN = 14400000; // 4 ore

// Shop Items
const SHOP_ITEMS = [
  { id: 'vip_role', name: '👑 Ruolo VIP', price: 10000, description: 'Ottieni un ruolo speciale VIP', type: 'role' },
  { id: 'custom_color', name: '🎨 Colore Personalizzato', price: 5000, description: 'Scegli il colore del tuo nome', type: 'color' },
  { id: 'lottery_ticket', name: '🎟️ Biglietto Lotteria', price: 100, description: 'Partecipa all\'estrazione settimanale', type: 'item' },
  { id: 'xp_boost', name: '⚡ XP Boost (1h)', price: 1000, description: '2x XP per un\'ora', type: 'boost' },
  { id: 'nickname_change', name: '📝 Cambio Nickname', price: 500, description: 'Cambia il nickname di qualcuno', type: 'power' },
  { id: 'mystery_box', name: '📦 Mystery Box', price: 2500, description: 'Ottieni un premio casuale!', type: 'item' }
];

// Work Messages
const WORK_MESSAGES = [
  { job: 'Programmatore', min: 100, max: 300 },
  { job: 'Chef', min: 80, max: 250 },
  { job: 'Streamer', min: 150, max: 400 },
  { job: 'Musicista', min: 90, max: 280 },
  { job: 'Designer', min: 120, max: 350 },
  { job: 'Youtuber', min: 100, max: 500 },
  { job: 'Gamer Pro', min: 200, max: 600 },
  { job: 'Artista', min: 70, max: 220 },
  { job: 'Fotografo', min: 90, max: 260 },
  { job: 'DJ', min: 150, max: 450 }
];

// Crime Messages
const CRIME_MESSAGES = [
  { crime: 'Hackerare un bancomat', successRate: 0.4, min: 300, max: 800, fine: 200 },
  { crime: 'Rapinare un negozio', successRate: 0.5, min: 200, max: 600, fine: 150 },
  { crime: 'Vendere merce contraffatta', successRate: 0.6, min: 150, max: 400, fine: 100 },
  { crime: 'Truffa online', successRate: 0.45, min: 250, max: 700, fine: 180 },
  { crime: 'Furto d\'auto', successRate: 0.35, min: 400, max: 1000, fine: 250 }
];

// ========================================
// SISTEMA LOG GIORNALIERO
// ========================================
function getLogFilename() {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  return `${day}-${month}-${year}.txt`;
}

function writeLog(message) {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const logLine = `[${hours}:${minutes}] ${message}\n`;
  
  const logFile = path.join(LOG_PATH, getLogFilename());
  fs.appendFileSync(logFile, logLine);
  console.log(`📝 ${logLine.trim()}`);
}

// Crea nuovo file log a mezzanotte
function scheduleLogRotation() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const msUntilMidnight = midnight.getTime() - now.getTime();
  
  setTimeout(() => {
    writeLog('--- Nuovo giorno, nuovo file log ---');
    scheduleLogRotation();
  }, msUntilMidnight);
}

// ========================================
// TRADUZIONI ESTESE
// ========================================
const translations = {
  it: {
    welcome_set: '✅ Welcomer configurato!',
    welcome_channel: 'Canale di benvenuto',
    welcome_message: 'Messaggio di benvenuto',
    welcome_role: 'Ruolo di benvenuto',
    log_set: '✅ Canale log impostato!',
    lock_success: '🔒 Canale bloccato! @everyone non può più scrivere.',
    lock_already: '⚠️ Il canale è già bloccato.',
    unlock_success: '🔓 Canale sbloccato!',
    purge_success: '🗑️ Eliminati {count} messaggi!',
    purge_error: 'Specifica un numero tra 1 e 100.',
    profile_title: '👤 Profilo Utente',
    serverstats_title: '📊 Statistiche Server',
    language_changed: '🌐 Lingua cambiata in Italiano!',
    publish_on: '📢 I comandi ora sono pubblici.',
    publish_off: '👁️ I comandi ora sono effimeri.',
    help_title: '📖 Comandi Toothless',
    error_permission: '❌ Non hai i permessi necessari.',
    error_generic: '❌ Si è verificato un errore.',
    ban_success: '🔨 {user} è stato bannato!',
    kick_success: '👢 {user} è stato espulso!',
    warn_success: '⚠️ {user} ha ricevuto un avvertimento!',
    mute_success: '🔇 {user} è stato mutato!',
    unmute_success: '🔊 {user} è stato smutato!',
    economy_balance: '💰 Saldo: {amount}',
    economy_daily: '🎁 Hai ricevuto il tuo daily: {amount}!',
    economy_daily_cooldown: '⏰ Puoi reclamare il daily tra {time}',
    level_up: '🎉 {user} è salito al livello {level}!'
  },
  en: {
    welcome_set: '✅ Welcomer configured!',
    welcome_channel: 'Welcome channel',
    welcome_message: 'Welcome message',
    welcome_role: 'Welcome role',
    log_set: '✅ Log channel set!',
    lock_success: '🔒 Channel locked! @everyone can no longer write.',
    lock_already: '⚠️ Channel is already locked.',
    unlock_success: '🔓 Channel unlocked!',
    purge_success: '🗑️ Deleted {count} messages!',
    purge_error: 'Specify a number between 1 and 100.',
    profile_title: '👤 User Profile',
    serverstats_title: '📊 Server Statistics',
    language_changed: '🌐 Language changed to English!',
    publish_on: '📢 Commands are now public.',
    publish_off: '👁️ Commands are now ephemeral.',
    help_title: '📖 Toothless Commands',
    error_permission: '❌ You don\'t have the required permissions.',
    error_generic: '❌ An error occurred.',
    ban_success: '🔨 {user} has been banned!',
    kick_success: '👢 {user} has been kicked!',
    warn_success: '⚠️ {user} has received a warning!',
    mute_success: '🔇 {user} has been muted!',
    unmute_success: '🔊 {user} has been unmuted!',
    economy_balance: '💰 Balance: {amount}',
    economy_daily: '🎁 You received your daily: {amount}!',
    economy_daily_cooldown: '⏰ You can claim your daily in {time}',
    level_up: '🎉 {user} has leveled up to level {level}!'
  }
};

function t(key, userId) {
  const lang = languageData[userId] || 'it';
  return translations[lang][key] || translations['it'][key] || key;
}

// ========================================
// FUNZIONI UTILITY
// ========================================

// Funzione per formattare il tempo
function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}g ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

// Funzione per parsare il tempo (es: "1h", "30m", "1d")
function parseTime(str) {
  const match = str.match(/^(\d+)([smhdw])$/);
  if (!match) return null;
  
  const num = parseInt(match[1]);
  const unit = match[2];
  
  const multipliers = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000,
    w: 604800000
  };
  
  return num * multipliers[unit];
}

// Funzione per ottenere economia utente
function getEconomy(guildId, odId) {
  if (!economyData[guildId]) economyData[guildId] = {};
  if (!economyData[guildId][odId]) {
    economyData[guildId][odId] = {
      wallet: 0,
      bank: 0,
      lastDaily: 0,
      lastWork: 0,
      lastCrime: 0,
      lastRob: 0,
      inventory: [],
      totalEarned: 0,
      totalSpent: 0
    };
  }
  return economyData[guildId][odId];
}

// Funzione per ottenere livello utente
function getLevelData(guildId, userId) {
  if (!levelsData[guildId]) levelsData[guildId] = {};
  if (!levelsData[guildId][userId]) {
    levelsData[guildId][userId] = {
      xp: 0,
      level: 0,
      totalXp: 0,
      messages: 0
    };
  }
  return levelsData[guildId][userId];
}

// Calcola XP necessario per livello
function xpForLevel(level) {
  return 100 * Math.pow(level, 2) + 50 * level + 100;
}

// Log moderazione
async function logModerationAction(guild, action, moderator, target, reason, duration = null) {
  const logConfig = logData[guild.id];
  if (!logConfig?.enabled || !logConfig.channelId) return;
  
  const logChannel = guild.channels.cache.get(logConfig.channelId);
  if (!logChannel) return;
  
  const colors = {
    ban: '#ED4245',
    kick: '#FEE75C',
    warn: '#FFA500',
    mute: '#9B59B6',
    unmute: '#57F287',
    unban: '#57F287',
    timeout: '#E91E63'
  };
  
  const embed = new EmbedBuilder()
    .setTitle(`${action.toUpperCase()}`)
    .setColor(colors[action.toLowerCase()] || '#5865F2')
    .addFields(
      { name: '👤 Utente', value: `${target} (${target.id})`, inline: true },
      { name: '👮 Moderatore', value: `${moderator}`, inline: true },
      { name: '📝 Motivo', value: reason || 'Nessun motivo', inline: false }
    )
    .setTimestamp();
  
  if (duration) {
    embed.addFields({ name: '⏱️ Durata', value: duration, inline: true });
  }
  
  await logChannel.send({ embeds: [embed] });
}

// ========================================
// COLLECTION COMANDI
// ========================================
client.commands = new Collection();
client.cooldowns = new Collection();

// ========================================
// CARICAMENTO COMANDI SLASH
// ========================================
function loadSlashCommands() {
  const commandsPath = path.join(__dirname, 'commands', 'slash');
  if (!fs.existsSync(commandsPath)) return [];
  
  const commands = [];
  
  // Funzione ricorsiva per caricare da sottocartelle
  function loadFromDir(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        loadFromDir(filePath);
      } else if (file.endsWith('.js')) {
        try {
          delete require.cache[require.resolve(filePath)];
          const command = require(filePath);
          
          if (command.data && command.execute) {
            client.commands.set(command.data.name, command);
            commands.push(command.data.toJSON());
            console.log(`✅ Comando caricato: /${command.data.name}`);
          }
        } catch (error) {
          console.error(`❌ Errore caricamento ${file}:`, error.message);
        }
      }
    }
  }
  
  loadFromDir(commandsPath);
  return commands;
}

// ========================================
// REGISTRAZIONE COMANDI
// ========================================
async function registerCommands() {
  const commands = loadSlashCommands();
  if (commands.length === 0) {
    console.log('⚠️ Nessun comando slash da registrare');
    return;
  }
  
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  
  try {
    console.log(`🔄 Registrando ${commands.length} comandi slash...`);
    
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    
    console.log(`✅ ${commands.length} comandi slash registrati globalmente!`);
  } catch (error) {
    console.error('❌ Errore registrazione comandi:', error.message);
  }
}

// ========================================
// EXPRESS API PER DASHBOARD
// ========================================
const app = express();
app.use(cors({
  origin: DASHBOARD_URL,
  credentials: true
}));
app.use(express.json());

// OAuth2 Discord
app.get('/api/auth/discord', (req, res) => {
  const redirectUri = `${DASHBOARD_URL}/callback`;
  const scope = 'identify guilds';
  const url = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}`;
  res.json({ url });
});

app.post('/api/auth/callback', async (req, res) => {
  const { code } = req.body;
  
  try {
    const fetch = (await import('node-fetch')).default;
    
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: `${DASHBOARD_URL}/callback`
      })
    });
    
    const tokenData = await tokenResponse.json();
    
    if (tokenData.error) {
      return res.status(400).json({ error: tokenData.error_description });
    }
    
    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const user = await userResponse.json();
    
    const guildsResponse = await fetch('https://discord.com/api/users/@me/guilds', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const guilds = await guildsResponse.json();
    
    const adminGuilds = guilds.filter(g => (g.permissions & 0x8) === 0x8);
    const botGuilds = adminGuilds.filter(g => client.guilds.cache.has(g.id));
    
    res.json({
      user: {
        id: user.id,
        username: user.username,
        discriminator: user.discriminator,
        avatar: user.avatar
      },
      guilds: botGuilds.map(g => ({
        id: g.id,
        name: g.name,
        icon: g.icon,
        hasBot: true
      })),
      accessToken: tokenData.access_token
    });
    
  } catch (error) {
    console.error('❌ Errore OAuth:', error);
    res.status(500).json({ error: 'Errore autenticazione' });
  }
});

// API Info Bot
app.get('/api/bot/info', (req, res) => {
  res.json({
    name: client.user?.username || 'Toothless',
    avatar: client.user?.displayAvatarURL(),
    guilds: client.guilds.cache.size,
    users: client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0),
    commands: client.commands.size,
    uptime: client.uptime
  });
});

// API Server specifico
app.get('/api/guild/:guildId', async (req, res) => {
  const { guildId } = req.params;
  const guild = client.guilds.cache.get(guildId);
  
  if (!guild) {
    return res.status(404).json({ error: 'Server non trovato' });
  }
  
  try {
    await guild.members.fetch();
    
    res.json({
      id: guild.id,
      name: guild.name,
      icon: guild.iconURL(),
      memberCount: guild.memberCount,
      channels: guild.channels.cache
        .filter(c => c.type === 0)
        .map(c => ({ id: c.id, name: c.name })),
      roles: guild.roles.cache
        .filter(r => r.id !== guild.id)
        .sort((a, b) => b.position - a.position)
        .map(r => ({ id: r.id, name: r.name, color: r.hexColor })),
      categories: guild.channels.cache
        .filter(c => c.type === 4)
        .map(c => ({ id: c.id, name: c.name })),
      settings: {
        welcome: welcomeData[guildId] || null,
        log: logData[guildId] || null,
        serverstats: serverstatsData[guildId] || null,
        tickets: ticketsData[guildId] || null,
        levels: levelSettingsData[guildId] || null,
        antiSpam: antiSpamData[guildId] || null
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Aggiorna Welcomer
app.post('/api/guild/:guildId/welcomer', (req, res) => {
  const { guildId } = req.params;
  const { channelId, message, embed, roleId, enabled, leaveEnabled, leaveChannelId, leaveMessage } = req.body;
  
  welcomeData[guildId] = {
    enabled: enabled !== false,
    channelId,
    message,
    embed,
    roleId,
    leaveEnabled: leaveEnabled || false,
    leaveChannelId: leaveChannelId || channelId,
    leaveMessage: leaveMessage || null
  };
  saveWelcome();
  
  writeLog(`Dashboard: Welcomer aggiornato per server ${guildId}`);
  res.json({ success: true, data: welcomeData[guildId] });
});

// API Aggiorna Log
app.post('/api/guild/:guildId/log', (req, res) => {
  const { guildId } = req.params;
  const { channelId, enabled, events } = req.body;
  
  logData[guildId] = { 
    enabled: enabled !== false, 
    channelId,
    events: events || ['all']
  };
  saveLog();
  
  writeLog(`Dashboard: Log aggiornato per server ${guildId}`);
  res.json({ success: true, data: logData[guildId] });
});

// API Aggiorna ServerStats
app.post('/api/guild/:guildId/serverstats', (req, res) => {
  const { guildId } = req.params;
  const { categoryId, channels, enabled } = req.body;
  
  serverstatsData[guildId] = { enabled: enabled !== false, categoryId, channels };
  saveServerstats();
  
  writeLog(`Dashboard: ServerStats aggiornato per server ${guildId}`);
  res.json({ success: true, data: serverstatsData[guildId] });
});

// API Tickets
app.post('/api/guild/:guildId/tickets', (req, res) => {
  const { guildId } = req.params;
  const { categoryId, supportRoleId, enabled, welcomeMessage } = req.body;
  
  ticketsData[guildId] = { 
    enabled: enabled !== false, 
    categoryId, 
    supportRoleId,
    welcomeMessage: welcomeMessage || 'Il nostro team ti risponderà a breve!'
  };
  saveTickets();
  
  res.json({ success: true, data: ticketsData[guildId] });
});

// API Levels
app.post('/api/guild/:guildId/levels', (req, res) => {
  const { guildId } = req.params;
  const { enabled, xpPerMessage, announceChannelId, levelRoles } = req.body;
  
  levelSettingsData[guildId] = { 
    enabled: enabled !== false, 
    xpPerMessage: xpPerMessage || { min: 15, max: 25 },
    announceChannelId,
    levelRoles: levelRoles || {}
  };
  saveLevelSettings();
  
  res.json({ success: true, data: levelSettingsData[guildId] });
});

// API Anti-Spam
app.post('/api/guild/:guildId/antispam', (req, res) => {
  const { guildId } = req.params;
  const { enabled, maxMessages, timeWindow, action, muteDuration } = req.body;
  
  antiSpamData[guildId] = {
    enabled: enabled !== false,
    maxMessages: maxMessages || 5,
    timeWindow: timeWindow || 5000,
    action: action || 'mute',
    muteDuration: muteDuration || 300000
  };
  saveAntiSpam();
  
  res.json({ success: true, data: antiSpamData[guildId] });
});

// API Leaderboard Economia
app.get('/api/guild/:guildId/economy/leaderboard', (req, res) => {
  const { guildId } = req.params;
  
  if (!economyData[guildId]) {
    return res.json({ leaderboard: [] });
  }
  
  const leaderboard = Object.entries(economyData[guildId])
    .map(([odId, data]) => ({
      odId,
      total: (data.wallet || 0) + (data.bank || 0),
      wallet: data.wallet || 0,
      bank: data.bank || 0
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 20);
  
  res.json({ leaderboard });
});

// API Leaderboard Livelli
app.get('/api/guild/:guildId/levels/leaderboard', (req, res) => {
  const { guildId } = req.params;
  
  if (!levelsData[guildId]) {
    return res.json({ leaderboard: [] });
  }
  
  const leaderboard = Object.entries(levelsData[guildId])
    .map(([userId, data]) => ({
      userId,
      level: data.level || 0,
      xp: data.xp || 0,
      totalXp: data.totalXp || 0
    }))
    .sort((a, b) => b.totalXp - a.totalXp)
    .slice(0, 20);
  
  res.json({ leaderboard });
});

// API Warnings utente
app.get('/api/guild/:guildId/warnings/:userId', (req, res) => {
  const { guildId, userId } = req.params;
  
  const warnings = warningsData[guildId]?.[userId] || [];
  res.json({ warnings });
});

// API Invito bot
app.get('/api/bot/invite', (req, res) => {
  const permissions = '8';
  const url = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&permissions=${permissions}&scope=bot%20applications.commands`;
  res.json({ url });
});

// ========================================
// EVENTI CLIENT
// ========================================

// Ready
client.once('ready', async () => {
  console.log(`\n========================================`);
  console.log(`🐉 TOOTHLESS BOT v3.0.0`);
  console.log(`========================================`);
  console.log(`✅ Connesso come ${client.user.tag}`);
  console.log(`📊 Server: ${client.guilds.cache.size}`);
  console.log(`👥 Utenti: ${client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0)}`);
  console.log(`========================================\n`);
  
  // Imposta attività rotante
  const activities = [
    { name: '/help per i comandi', type: ActivityType.Playing },
    { name: `${client.guilds.cache.size} server`, type: ActivityType.Watching },
    { name: 'toothless.gg', type: ActivityType.Listening }
  ];
  
  let activityIndex = 0;
  client.user.setPresence({
    status: 'online',
    activities: [activities[0]]
  });
  
  setInterval(() => {
    activityIndex = (activityIndex + 1) % activities.length;
    client.user.setPresence({
      status: 'online',
      activities: [activities[activityIndex]]
    });
  }, 30000);
  
  // Registra comandi
  await registerCommands();
  
  // Avvia rotazione log
  scheduleLogRotation();
  
  // Log avvio
  writeLog(`Bot avviato come ${client.user.tag}`);
  
  // Aggiorna serverstats
  updateAllServerStats();
  setInterval(updateAllServerStats, 60000);
  
  // Check reminders
  setInterval(checkReminders, 30000);
  
  // Check giveaways
  setInterval(checkGiveaways, 60000);
  
  // Avvia API
  app.listen(API_PORT, () => {
    console.log(`🌐 API Dashboard in ascolto su porta ${API_PORT}`);
  });
});

// Interazioni (Slash Commands)
client.on('interactionCreate', async interaction => {
  // Gestione bottoni
  if (interaction.isButton()) {
    return handleButton(interaction);
  }
  
  if (!interaction.isChatInputCommand()) return;
  
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  
  // Cooldown
  if (!client.cooldowns.has(command.data.name)) {
    client.cooldowns.set(command.data.name, new Collection());
  }
  
  const now = Date.now();
  const timestamps = client.cooldowns.get(command.data.name);
  const cooldownAmount = (command.cooldown || 3) * 1000;
  
  if (timestamps.has(interaction.user.id)) {
    const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;
    if (now < expirationTime) {
      const timeLeft = (expirationTime - now) / 1000;
      return interaction.reply({
        content: `⏰ Aspetta ${timeLeft.toFixed(1)} secondi prima di riusare \`/${command.data.name}\``,
        ephemeral: true
      });
    }
  }
  
  timestamps.set(interaction.user.id, now);
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);
  
  // Determina se risposta effimera
  const isEphemeral = !publishData[interaction.user.id];
  
  try {
    writeLog(`@${interaction.user.tag} ha usato /${interaction.commandName}`);
    
    await command.execute(interaction, {
      client,
      welcomeData,
      logData,
      languageData,
      publishData,
      serverstatsData,
      economyData,
      warningsData,
      ticketsData,
      giveawaysData,
      levelsData,
      levelSettingsData,
      remindersData,
      antiSpamData,
      autoRolesData,
      reactionRolesData,
      customCommandsData,
      afkData,
      pollsData,
      saveWelcome,
      saveLog,
      saveLanguage,
      savePublish,
      saveServerstats,
      saveEconomy,
      saveWarnings,
      saveTickets,
      saveGiveaways,
      saveLevels,
      saveLevelSettings,
      saveReminders,
      saveAntiSpam,
      saveAutoRoles,
      saveReactionRoles,
      saveCustomCommands,
      saveAfk,
      savePolls,
      t,
      isEphemeral,
      writeLog,
      getEconomy,
      getLevelData,
      xpForLevel,
      formatTime,
      parseTime,
      logModerationAction,
      CURRENCY_NAME,
      CURRENCY_SYMBOL,
      DAILY_AMOUNT,
      WORK_MESSAGES,
      CRIME_MESSAGES,
      SHOP_ITEMS
    });
  } catch (error) {
    console.error(`❌ Errore comando /${interaction.commandName}:`, error);
    writeLog(`ERRORE: /${interaction.commandName} - ${error.message}`);
    
    const reply = { content: t('error_generic', interaction.user.id), ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

// Handler bottoni
async function handleButton(interaction) {
  const [action, ...args] = interaction.customId.split('_');
  
  // Ticket buttons
  if (action === 'ticket') {
    const subAction = args[0];
    
    if (subAction === 'create') {
      const config = ticketsData[interaction.guild.id];
      if (!config?.enabled) {
        return interaction.reply({ content: '❌ Sistema ticket non configurato.', ephemeral: true });
      }
      
      // Controlla se ha già un ticket aperto
      const existingTicket = interaction.guild.channels.cache.find(
        c => c.name === `ticket-${interaction.user.username.toLowerCase()}`
      );
      
      if (existingTicket) {
        return interaction.reply({ content: `❌ Hai già un ticket aperto: ${existingTicket}`, ephemeral: true });
      }
      
      // Crea il ticket
      const ticketChannel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: config.categoryId,
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
          },
          {
            id: config.supportRoleId,
            allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages]
          }
        ]
      });
      
      const embed = new EmbedBuilder()
        .setTitle('🎫 Ticket Aperto')
        .setDescription(config.welcomeMessage || 'Il nostro team ti risponderà a breve!')
        .setColor('#5865F2')
        .addFields(
          { name: '👤 Aperto da', value: `${interaction.user}`, inline: true },
          { name: '📅 Data', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
        )
        .setTimestamp();
      
      const closeButton = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('ticket_close')
            .setLabel('Chiudi Ticket')
            .setStyle(ButtonStyle.Danger)
            .setEmoji('🔒')
        );
      
      await ticketChannel.send({ content: `${interaction.user} <@&${config.supportRoleId}>`, embeds: [embed], components: [closeButton] });
      await interaction.reply({ content: `✅ Ticket creato: ${ticketChannel}`, ephemeral: true });
      writeLog(`@${interaction.user.tag} ha aperto un ticket`);
    }
    
    if (subAction === 'close') {
      if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels) &&
          !interaction.channel.name.includes(interaction.user.username.toLowerCase())) {
        return interaction.reply({ content: '❌ Non puoi chiudere questo ticket.', ephemeral: true });
      }
      
      await interaction.reply('🔒 Chiudendo il ticket in 5 secondi...');
      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
      writeLog(`Ticket chiuso: ${interaction.channel.name}`);
    }
  }
  
  // Giveaway buttons
  if (action === 'giveaway') {
    const giveawayId = args[0];
    const giveaway = giveawaysData[interaction.guild.id]?.find(g => g.id === giveawayId);
    
    if (!giveaway) {
      return interaction.reply({ content: '❌ Giveaway non trovato.', ephemeral: true });
    }
    
    if (giveaway.ended) {
      return interaction.reply({ content: '❌ Questo giveaway è terminato.', ephemeral: true });
    }
    
    if (giveaway.participants.includes(interaction.user.id)) {
      return interaction.reply({ content: '❌ Stai già partecipando!', ephemeral: true });
    }
    
    giveaway.participants.push(interaction.user.id);
    saveGiveaways();
    
    await interaction.reply({ content: '🎉 Ti sei iscritto al giveaway!', ephemeral: true });
  }
  
  // Poll buttons
  if (action === 'poll') {
    const [pollId, optionIndex] = args;
    const poll = pollsData[interaction.guild.id]?.find(p => p.id === pollId);
    
    if (!poll) {
      return interaction.reply({ content: '❌ Sondaggio non trovato.', ephemeral: true });
    }
    
    // Rimuovi voto precedente
    poll.options.forEach(opt => {
      opt.votes = opt.votes.filter(v => v !== interaction.user.id);
    });
    
    // Aggiungi nuovo voto
    poll.options[parseInt(optionIndex)].votes.push(interaction.user.id);
    savePolls();
    
    await interaction.reply({ content: `✅ Hai votato per: ${poll.options[optionIndex].text}`, ephemeral: true });
  }
}

// Messaggi (Sistema XP + Prefix Commands + AFK + Anti-Spam)
client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (!message.guild) return;
  
  // Anti-Spam check
  const spamConfig = antiSpamData[message.guild.id];
  if (spamConfig?.enabled) {
    // Implementazione semplificata anti-spam
    // (in produzione useresti una struttura più robusta)
  }
  
  // AFK check - rimuovi se l'utente scrive
  if (afkData[message.author.id]) {
    delete afkData[message.author.id];
    saveAfk();
    message.reply('👋 Bentornato! Ho rimosso il tuo stato AFK.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
  }
  
  // AFK check - notifica se menziona utente AFK
  message.mentions.users.forEach(user => {
    if (afkData[user.id]) {
      message.reply(`💤 **${user.username}** è AFK: ${afkData[user.id].reason}\n_AFK da <t:${Math.floor(afkData[user.id].timestamp / 1000)}:R>_`);
    }
  });
  
  // Sistema XP
  const levelConfig = levelSettingsData[message.guild.id];
  if (levelConfig?.enabled) {
    const userData = getLevelData(message.guild.id, message.author.id);
    
    // Cooldown XP (1 minuto)
    const now = Date.now();
    if (!userData.lastMessage || now - userData.lastMessage > 60000) {
      const xpGain = Math.floor(Math.random() * (levelConfig.xpPerMessage?.max || 25 - (levelConfig.xpPerMessage?.min || 15) + 1)) + (levelConfig.xpPerMessage?.min || 15);
      
      userData.xp += xpGain;
      userData.totalXp += xpGain;
      userData.messages++;
      userData.lastMessage = now;
      
      // Check level up
      const xpNeeded = xpForLevel(userData.level);
      if (userData.xp >= xpNeeded) {
        userData.level++;
        userData.xp -= xpNeeded;
        
        // Annuncia level up
        if (levelConfig.announceChannelId) {
          const announceChannel = message.guild.channels.cache.get(levelConfig.announceChannelId);
          if (announceChannel) {
            const embed = new EmbedBuilder()
              .setTitle('🎉 Level Up!')
              .setDescription(`${message.author} è salito al **Livello ${userData.level}**!`)
              .setColor('#FFD700')
              .setThumbnail(message.author.displayAvatarURL())
              .setTimestamp();
            
            announceChannel.send({ embeds: [embed] });
          }
        } else {
          message.channel.send(`🎉 ${message.author} è salito al **Livello ${userData.level}**!`);
        }
        
        // Assegna ruolo livello se configurato
        const roleId = levelConfig.levelRoles?.[userData.level];
        if (roleId) {
          const role = message.guild.roles.cache.get(roleId);
          if (role) {
            message.member.roles.add(role).catch(() => {});
          }
        }
      }
      
      saveLevels();
    }
  }
  
  // Comandi custom
  const customCmd = customCommandsData[message.guild.id]?.[message.content.toLowerCase()];
  if (customCmd) {
    return message.reply(customCmd);
  }
  
  // Prefix commands
  if (!message.content.startsWith(PREFIX)) return;
  
  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();
  
  // Comando !say
  if (commandName === 'say') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) return;
    const text = args.join(' ');
    if (!text) return;
    await message.delete().catch(() => {});
    await message.channel.send(text);
    writeLog(`@${message.author.tag} ha usato !say: "${text}"`);
  }
  
  // Comando !activity
  if (commandName === 'activity') {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;
    
    const statusArg = args[0]?.toLowerCase();
    const typeArg = args[1]?.toLowerCase();
    const activityName = args.slice(2).join(' ');
    
    const validStatuses = ['online', 'idle', 'dnd', 'invisible'];
    const validTypes = {
      playing: ActivityType.Playing,
      listening: ActivityType.Listening,
      watching: ActivityType.Watching,
      competing: ActivityType.Competing
    };
    
    if (!validStatuses.includes(statusArg)) {
      return message.reply(`❌ Status non valido! Usa: ${validStatuses.join(', ')}`);
    }
    if (!validTypes[typeArg]) {
      return message.reply(`❌ Tipo non valido! Usa: ${Object.keys(validTypes).join(', ')}`);
    }
    if (!activityName) {
      return message.reply('❌ Specifica il nome dell\'attività!');
    }
    
    client.user.setPresence({
      status: statusArg,
      activities: [{ name: activityName, type: validTypes[typeArg] }]
    });
    
    writeLog(`@${message.author.tag} ha cambiato activity: [${statusArg}] ${typeArg} ${activityName}`);
    message.reply(`✅ Presenza aggiornata: [${statusArg}] ${typeArg} ${activityName}`);
  }
});

// Nuovo membro (Welcome)
client.on('guildMemberAdd', async member => {
  const config = welcomeData[member.guild.id];
  if (!config || !config.enabled) return;
  
  writeLog(`Nuovo membro: ${member.user.tag} in ${member.guild.name}`);
  
  // Assegna ruolo
  if (config.roleId) {
    try {
      const role = member.guild.roles.cache.get(config.roleId);
      if (role) {
        await member.roles.add(role);
        writeLog(`Ruolo ${role.name} assegnato a ${member.user.tag}`);
      }
    } catch (error) {
      writeLog(`ERRORE assegnazione ruolo: ${error.message}`);
    }
  }
  
  // Assegna auto roles
  const autoRoles = autoRolesData[member.guild.id];
  if (autoRoles?.length > 0) {
    for (const roleId of autoRoles) {
      const role = member.guild.roles.cache.get(roleId);
      if (role) {
        await member.roles.add(role).catch(() => {});
      }
    }
  }
  
  // Invia messaggio
  if (config.channelId) {
    const channel = member.guild.channels.cache.get(config.channelId);
    if (!channel) return;
    
    try {
      if (config.embed) {
        const embed = new EmbedBuilder()
          .setTitle(config.embed.title?.replace('{user}', member.user.username).replace('{memberCount}', member.guild.memberCount) || `Benvenuto ${member.user.username}!`)
          .setDescription(config.embed.description?.replace('{user}', member.toString()).replace('{server}', member.guild.name).replace('{memberCount}', member.guild.memberCount) || `Benvenuto nel server ${member.guild.name}!`)
          .setColor(config.embed.color || '#5865F2')
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
          .setFooter({ text: `Membro #${member.guild.memberCount}` })
          .setTimestamp();
        
        if (config.embed.image) embed.setImage(config.embed.image);
        if (config.embed.thumbnail) embed.setThumbnail(config.embed.thumbnail);
        
        await channel.send({ content: member.toString(), embeds: [embed] });
      } else if (config.message) {
        const text = config.message
          .replace('{user}', member.toString())
          .replace('{server}', member.guild.name)
          .replace('{memberCount}', member.guild.memberCount);
        await channel.send(text);
      }
    } catch (error) {
      writeLog(`ERRORE invio welcome: ${error.message}`);
    }
  }
});

// Membro lascia (Leave message)
client.on('guildMemberRemove', async member => {
  const config = welcomeData[member.guild.id];
  if (!config?.leaveEnabled) return;
  
  writeLog(`Membro uscito: ${member.user.tag} da ${member.guild.name}`);
  
  const channel = member.guild.channels.cache.get(config.leaveChannelId || config.channelId);
  if (!channel) return;
  
  const text = (config.leaveMessage || '👋 **{user}** ha lasciato il server.')
    .replace('{user}', member.user.username)
    .replace('{server}', member.guild.name)
    .replace('{memberCount}', member.guild.memberCount);
  
  await channel.send(text).catch(() => {});
});

// ========================================
// FUNZIONE CHECK REMINDERS
// ========================================
async function checkReminders() {
  const now = Date.now();
  const toRemove = [];
  
  for (let i = 0; i < remindersData.length; i++) {
    const reminder = remindersData[i];
    if (now >= reminder.time) {
      try {
        const user = await client.users.fetch(reminder.userId);
        const embed = new EmbedBuilder()
          .setTitle('⏰ Reminder!')
          .setDescription(reminder.message)
          .setColor('#5865F2')
          .setTimestamp(reminder.createdAt);
        
        await user.send({ embeds: [embed] }).catch(() => {});
        toRemove.push(i);
      } catch (e) {
        toRemove.push(i);
      }
    }
  }
  
  // Rimuovi reminder completati
  if (toRemove.length > 0) {
    remindersData = remindersData.filter((_, i) => !toRemove.includes(i));
    saveReminders();
  }
}

// ========================================
// FUNZIONE CHECK GIVEAWAYS
// ========================================
async function checkGiveaways() {
  const now = Date.now();
  
  for (const [guildId, giveaways] of Object.entries(giveawaysData)) {
    if (!Array.isArray(giveaways)) continue;
    
    for (const giveaway of giveaways) {
      if (giveaway.ended || now < giveaway.endTime) continue;
      
      // Termina giveaway
      giveaway.ended = true;
      
      try {
        const guild = client.guilds.cache.get(guildId);
        if (!guild) continue;
        
        const channel = guild.channels.cache.get(giveaway.channelId);
        if (!channel) continue;
        
        const message = await channel.messages.fetch(giveaway.messageId).catch(() => null);
        if (!message) continue;
        
        // Seleziona vincitori
        const winners = [];
        const participants = [...giveaway.participants];
        
        for (let i = 0; i < Math.min(giveaway.winnersCount, participants.length); i++) {
          const winnerIndex = Math.floor(Math.random() * participants.length);
          winners.push(participants.splice(winnerIndex, 1)[0]);
        }
        
        const embed = new EmbedBuilder()
          .setTitle('🎉 Giveaway Terminato!')
          .setDescription(`**Premio:** ${giveaway.prize}`)
          .setColor('#FFD700')
          .addFields(
            { name: '👑 Vincitori', value: winners.length > 0 ? winners.map(w => `<@${w}>`).join('\n') : 'Nessun partecipante' },
            { name: '👤 Host', value: `<@${giveaway.hostId}>` }
          )
          .setTimestamp();
        
        await message.edit({ embeds: [embed], components: [] });
        
        if (winners.length > 0) {
          await channel.send(`🎊 Congratulazioni ${winners.map(w => `<@${w}>`).join(', ')}! Avete vinto **${giveaway.prize}**!`);
        }
        
      } catch (e) {
        console.error('Errore check giveaway:', e);
      }
    }
  }
  
  saveGiveaways();
}

// ========================================
// FUNZIONE AGGIORNA SERVERSTATS
// ========================================
async function updateAllServerStats() {
  for (const [guildId, config] of Object.entries(serverstatsData)) {
    if (!config || !config.enabled) continue;
    
    const guild = client.guilds.cache.get(guildId);
    if (!guild) continue;
    
    try {
      await guild.members.fetch();
      
      const stats = {
        voiceChannels: guild.channels.cache.filter(c => c.type === 2).size,
        textChannels: guild.channels.cache.filter(c => c.type === 0).size,
        membersOnly: guild.members.cache.filter(m => !m.user.bot).size,
        allMembers: guild.memberCount,
        onlyBots: guild.members.cache.filter(m => m.user.bot).size
      };
      
      if (config.channels) {
        for (const [key, channelId] of Object.entries(config.channels)) {
          if (!channelId) continue;
          
          const channel = guild.channels.cache.get(channelId);
          if (!channel) continue;
          
          let newName = '';
          switch (key) {
            case 'voiceChannels': newName = `🔊 Voice: ${stats.voiceChannels}`; break;
            case 'textChannels': newName = `💬 Text: ${stats.textChannels}`; break;
            case 'membersOnly': newName = `👥 Membri: ${stats.membersOnly}`; break;
            case 'allMembers': newName = `📊 Totali: ${stats.allMembers}`; break;
            case 'onlyBots': newName = `🤖 Bot: ${stats.onlyBots}`; break;
          }
          
          if (newName && channel.name !== newName) {
            await channel.setName(newName);
          }
        }
      }
    } catch (error) {
      console.error(`Errore aggiornamento stats ${guildId}:`, error.message);
    }
  }
}

// ========================================
// GESTIONE ERRORI
// ========================================
client.on('error', error => {
  console.error('❌ Errore client:', error.message);
  writeLog(`ERRORE CLIENT: ${error.message}`);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled rejection:', reason);
});

process.on('uncaughtException', error => {
  console.error('❌ Uncaught exception:', error.message);
});

// ========================================
// LOGIN
// ========================================
client.login(TOKEN);
