# Toothless Bot v2.0.0 - PRD

## Problem Statement
Creare un Discord Bot chiamato "Toothless" con dashboard web completa per gestione impostazioni.

## User Personas
1. **Admin Server Discord** - Gestisce server Discord, configura bot tramite dashboard
2. **Moderatore** - Usa comandi slash per moderazione (lock, purge)
3. **Utente Standard** - Visualizza profili, cambia lingua personale

## Core Requirements
- Discord Bot con Discord.js v14
- Slash Commands + Prefix Commands
- Persistenza dati tramite file JSON (no database)
- Dashboard Web con autenticazione Discord OAuth2
- Toggle dark/light mode
- Log giornalieri automatici

## Tech Stack
- **Bot**: Node.js, Discord.js v14, Express
- **Dashboard**: React, React Router, Lucide Icons
- **Persistenza**: File JSON

## What's Been Implemented ✅
*Data: 14 Feb 2026*

### Discord Bot
- [x] index.js principale con Express API integrata
- [x] Sistema comandi slash modulare
- [x] Comandi: /welcomer, /log, /lock, /purge, /profile, /serverstats, /language, /publish, /help
- [x] Comandi prefix: !say, !activity
- [x] Sistema log giornalieri (cartella /Log)
- [x] Persistenza JSON (welcome.json, log.json, language.json, publish.json, serverstats.json)
- [x] API REST per dashboard (OAuth2, guild settings)

### Dashboard Web
- [x] Landing page con branding Toothless
- [x] Toggle dark/light mode persistente
- [x] Login Discord OAuth2
- [x] Selezione server dove utente è admin
- [x] Gestione Welcomer (canale, messaggio, embed, ruolo)
- [x] Gestione Log channel
- [x] Visualizzazione statistiche server

### File .bat Windows
- [x] install.bat, start.bat, dev.bat per bot
- [x] install.bat, start.bat, build.bat per dashboard

## Prioritized Backlog

### P0 (Critical)
- [ ] User compila .env con credenziali Discord reali

### P1 (High)
- [ ] Gestione ServerStats da dashboard
- [ ] Sistema unlock canali (/unlock)
- [ ] Clear-commands.js per rimuovere comandi vecchi

### P2 (Medium)
- [ ] Notifiche toast migliorate in dashboard
- [ ] Preview embed in tempo reale
- [ ] Export/Import configurazioni server

## Next Tasks
1. Utente compila .env con TOKEN, CLIENT_ID, CLIENT_SECRET
2. Testare bot in server Discord reale
3. Eventualmente aggiungere più funzionalità da dashboard
