// Comando prefix: !activity
// Imposta l'attività del bot
// NON appare in /help

const { ActivityType } = require('discord.js');

module.exports = {
  name: 'activity',
  description: 'Imposta l\'attività del bot',
  adminOnly: true,
  
  validStatuses: ['online', 'idle', 'dnd', 'invisible'],
  validTypes: {
    playing: ActivityType.Playing,
    listening: ActivityType.Listening,
    watching: ActivityType.Watching,
    competing: ActivityType.Competing
  },
  
  async execute(message, args, ctx) {
    const { writeLog, client } = ctx;
    
    const statusArg = args[0]?.toLowerCase();
    const typeArg = args[1]?.toLowerCase();
    const activityName = args.slice(2).join(' ');
    
    if (!this.validStatuses.includes(statusArg)) {
      return message.reply(`❌ Status non valido! Usa: ${this.validStatuses.join(', ')}`);
    }
    
    if (!this.validTypes[typeArg]) {
      return message.reply(`❌ Tipo non valido! Usa: ${Object.keys(this.validTypes).join(', ')}`);
    }
    
    if (!activityName) {
      return message.reply('❌ Specifica il nome dell\'attività!');
    }
    
    client.user.setPresence({
      status: statusArg,
      activities: [{ name: activityName, type: this.validTypes[typeArg] }]
    });
    
    writeLog(`@${message.author.tag} ha cambiato activity: [${statusArg}] ${typeArg} ${activityName}`);
    message.reply(`✅ Presenza aggiornata: [${statusArg}] ${typeArg} ${activityName}`);
  }
};
