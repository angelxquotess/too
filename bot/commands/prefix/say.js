// Comando prefix: !say
// Ripete il messaggio e cancella l'originale
// NON appare in /help

module.exports = {
  name: 'say',
  description: 'Ripete il messaggio e cancella l\'originale',
  
  async execute(message, args, ctx) {
    const { writeLog } = ctx;
    const text = args.join(' ');
    
    if (!text) return;
    
    try {
      await message.delete();
      await message.channel.send(text);
      writeLog(`@${message.author.tag} ha usato !say: "${text}"`);
    } catch (error) {
      console.error('Errore !say:', error);
    }
  }
};
