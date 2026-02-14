# 🐉 Toothless Bot v3.0.0

Bot Discord avanzato con **50+ comandi** e Dashboard Web completa.

## ✨ Caratteristiche

### 🛡️ Moderazione
- Ban, Kick, Warn, Timeout
- Purge messaggi con filtri avanzati
- Lock/Unlock canali
- Slowmode
- Sistema avvertimenti

### 💰 Economia
- Balance, Daily, Work, Crime
- Sistema banca (deposit/withdraw)
- Rob altri utenti
- Shop con oggetti
- Inventario
- Slot machine
- Leaderboard

### 🎮 Fun
- 8ball, Coinflip, Dice
- Rock Paper Scissors
- Ship calculator
- Rate anything
- Barzellette
- Sondaggi
- Trivia
- Meme casuali
- Emojify

### 🔧 Utility
- Avatar/Banner viewer
- Server/User/Role info
- Promemoria
- Embed builder
- Calcolatrice
- Timestamp generator
- AFK status
- Ping

### 🎫 Tickets
- Sistema ticket completo
- Pannello con bottoni
- Aggiungi/rimuovi utenti

### 🎉 Giveaway
- Crea giveaway
- Timer automatico
- Reroll vincitori

### ⭐ Sistema Livelli
- XP per messaggi
- Rank card
- Ruoli automatici per livello
- Leaderboard

### ⚙️ Admin
- Welcomer personalizzabile
- Log moderazione
- Statistiche server
- Ruoli automatici
- Comandi personalizzati
- Annunci

## 📁 Struttura Progetto

```
toothless/
├── bot/                    # Discord Bot
│   ├── index.js            # File principale
│   ├── config.json         # Configurazione
│   ├── .env.example        # Template variabili ambiente
│   ├── commands/
│   │   ├── slash/          # Comandi slash (50+)
│   │   │   ├── moderation/ # Ban, kick, warn, etc.
│   │   │   ├── economy/    # Balance, daily, shop, etc.
│   │   │   ├── fun/        # 8ball, rps, poll, etc.
│   │   │   ├── utility/    # Avatar, serverinfo, etc.
│   │   │   ├── tickets/    # Sistema ticket
│   │   │   ├── giveaway/   # Giveaway
│   │   │   ├── levels/     # Sistema livelli
│   │   │   └── admin/      # Autorole, customcmd, etc.
│   │   └── prefix/         # Comandi prefix (!)
│   ├── data/               # Dati JSON
│   └── Log/                # Log giornalieri
│
└── dashboard/              # Dashboard Web React
    ├── src/
    └── public/
```

## 🚀 Installazione

### 1. Configura Discord Developer Portal

1. Vai su [Discord Developer Portal](https://discord.com/developers/applications)
2. Crea una nuova applicazione
3. Nella sezione "Bot":
   - Crea il bot
   - Copia il **TOKEN**
   - Abilita tutti gli Intents
4. Nella sezione "OAuth2":
   - Copia **CLIENT ID** e **CLIENT SECRET**
   - Aggiungi Redirect URI: `http://localhost:3000/callback`

### 2. Configura il Bot

```bash
cd bot
cp .env.example .env
# Modifica .env con i tuoi valori
npm install
npm start
```

### 3. Configura la Dashboard

```bash
cd dashboard
npm install
npm start
```

## 📋 Lista Comandi (50+)

### Moderazione (11)
| Comando | Descrizione |
|---------|-------------|
| `/ban` | Banna un utente |
| `/kick` | Espelli un utente |
| `/warn add/list/remove/clear` | Gestisci warn |
| `/timeout` | Timeout utente |
| `/untimeout` | Rimuovi timeout |
| `/unban` | Rimuovi ban |
| `/clear` | Elimina messaggi con filtri |
| `/purge` | Elimina messaggi |
| `/lock` | Blocca canale |
| `/unlock` | Sblocca canale |
| `/slowmode` | Imposta slowmode |

### Economia (12)
| Comando | Descrizione |
|---------|-------------|
| `/balance` | Controlla saldo |
| `/daily` | Bonus giornaliero |
| `/work` | Lavora per monete |
| `/crime` | Commetti un crimine |
| `/deposit` | Deposita in banca |
| `/withdraw` | Preleva dalla banca |
| `/pay` | Trasferisci monete |
| `/rob` | Deruba qualcuno |
| `/shop view/buy` | Negozio |
| `/inventory` | Inventario |
| `/slots` | Slot machine |
| `/leaderboard` | Classifica |

### Fun (12)
| Comando | Descrizione |
|---------|-------------|
| `/8ball` | Palla magica |
| `/coinflip` | Lancia moneta |
| `/dice` | Lancia dadi |
| `/rps` | Sasso carta forbice |
| `/ship` | Compatibilità |
| `/rate` | Vota qualcosa |
| `/joke` | Barzelletta |
| `/poll` | Sondaggio |
| `/trivia` | Quiz |
| `/meme` | Meme casuale |
| `/emojify` | Testo in emoji |
| `/choose` | Scegli tra opzioni |

### Utility (13)
| Comando | Descrizione |
|---------|-------------|
| `/avatar` | Mostra avatar |
| `/banner` | Mostra banner |
| `/serverinfo` | Info server |
| `/userinfo` | Info utente |
| `/roleinfo` | Info ruolo |
| `/profile` | Profilo completo |
| `/remind` | Promemoria |
| `/embed` | Crea embed |
| `/calc` | Calcolatrice |
| `/timestamp` | Timestamp Discord |
| `/afk` | Stato AFK |
| `/ping` | Latenza bot |
| `/botinfo` | Info bot |

### Tickets (5)
| Comando | Descrizione |
|---------|-------------|
| `/ticket setup` | Configura sistema |
| `/ticket panel` | Crea pannello |
| `/ticket close` | Chiudi ticket |
| `/ticket add` | Aggiungi utente |
| `/ticket remove` | Rimuovi utente |

### Giveaway (3)
| Comando | Descrizione |
|---------|-------------|
| `/giveaway start` | Avvia giveaway |
| `/giveaway end` | Termina giveaway |
| `/giveaway reroll` | Riesegui |

### Livelli (5)
| Comando | Descrizione |
|---------|-------------|
| `/rank` | Mostra livello |
| `/xpsettings toggle` | Attiva/disattiva |
| `/xpsettings channel` | Canale annunci |
| `/xpsettings role` | Ruolo per livello |
| `/xpsettings status` | Configurazione |

### Admin (8)
| Comando | Descrizione |
|---------|-------------|
| `/welcomer` | Sistema benvenuto |
| `/log` | Canale log |
| `/serverstats` | Statistiche canali |
| `/autorole add/remove/list` | Ruoli automatici |
| `/customcmd add/remove/list` | Comandi custom |
| `/announce` | Annuncio |
| `/language` | Cambia lingua |
| `/publish` | Risposte pubbliche |

### Prefix (!)
| Comando | Descrizione |
|---------|-------------|
| `!say [testo]` | Ripete il messaggio |
| `!activity [status] [tipo] [nome]` | Cambia attività |

## 📊 Dashboard

La dashboard web permette di:
- Autenticarsi con Discord OAuth2
- Visualizzare i server dove sei admin
- Configurare Welcomer (canale, messaggio, embed, ruolo)
- Configurare Log channel
- Configurare Sistema Ticket
- Configurare Sistema Livelli
- Visualizzare statistiche e leaderboard

## 🛠️ Tecnologie

- **Bot:** Node.js, Discord.js v14, Express
- **Dashboard:** React, React Router, Lucide Icons
- **Persistenza:** File JSON (no database)

## 📝 Licenza

MIT - Creato da angelxquotess, migliorato significativamente
