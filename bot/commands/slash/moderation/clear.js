const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Elimina messaggi con filtri avanzati')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(opt => opt.setName('numero').setDescription('Numero messaggi (1-100)').setMinValue(1).setMaxValue(100).setRequired(true))
    .addUserOption(opt => opt.setName('utente').setDescription('Solo da questo utente').setRequired(false))
    .addStringOption(opt => opt.setName('contiene').setDescription('Solo messaggi che contengono').setRequired(false))
    .addBooleanOption(opt => opt.setName('bot').setDescription('Solo messaggi dei bot').setRequired(false))
    .addBooleanOption(opt => opt.setName('link').setDescription('Solo messaggi con link').setRequired(false))
    .addBooleanOption(opt => opt.setName('immagini').setDescription('Solo messaggi con immagini').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { writeLog } = ctx;
    const amount = interaction.options.getInteger('numero');
    const targetUser = interaction.options.getUser('utente');
    const contains = interaction.options.getString('contiene');
    const botsOnly = interaction.options.getBoolean('bot');
    const linksOnly = interaction.options.getBoolean('link');
    const imagesOnly = interaction.options.getBoolean('immagini');
    
    await interaction.deferReply({ ephemeral: true });
    
    try {
      let messages = await interaction.channel.messages.fetch({ limit: 100 });
      
      // Applica filtri
      messages = messages.filter(m => {
        if (targetUser && m.author.id !== targetUser.id) return false;
        if (contains && !m.content.toLowerCase().includes(contains.toLowerCase())) return false;
        if (botsOnly && !m.author.bot) return false;
        if (linksOnly && !m.content.match(/https?:\/\/[^\s]+/)) return false;
        if (imagesOnly && m.attachments.size === 0) return false;
        return true;
      });
      
      messages = [...messages.values()].slice(0, amount);
      
      if (messages.length === 0) {
        return interaction.editReply({ content: '❌ Nessun messaggio trovato con i filtri specificati.' });
      }
      
      const deleted = await interaction.channel.bulkDelete(messages, true);
      
      let filterText = [];
      if (targetUser) filterText.push(`utente: ${targetUser.tag}`);
      if (contains) filterText.push(`contiene: "${contains}"`);
      if (botsOnly) filterText.push('solo bot');
      if (linksOnly) filterText.push('solo link');
      if (imagesOnly) filterText.push('solo immagini');
      
      await interaction.editReply({
        content: `🗑️ Eliminati **${deleted.size}** messaggi!${filterText.length > 0 ? `\nFiltri: ${filterText.join(', ')}` : ''}`
      });
      
      writeLog(`@${interaction.user.tag} ha eliminato ${deleted.size} messaggi con filtri: ${filterText.join(', ') || 'nessuno'}`);
    } catch (error) {
      await interaction.editReply({ content: `❌ Errore: ${error.message}` });
    }
  }
};