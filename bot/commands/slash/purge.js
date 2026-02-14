const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Elimina un numero specifico di messaggi')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(opt => opt
      .setName('numero')
      .setDescription('Numero di messaggi da eliminare (1-100)')
      .setMinValue(1)
      .setMaxValue(100)
      .setRequired(true))
    .addUserOption(opt => opt
      .setName('utente')
      .setDescription('Elimina solo messaggi di questo utente')
      .setRequired(false)),

  async execute(interaction, ctx) {
    const { isEphemeral, writeLog, logData } = ctx;
    const amount = interaction.options.getInteger('numero');
    const targetUser = interaction.options.getUser('utente');
    
    await interaction.deferReply({ ephemeral: true });
    
    try {
      let messages;
      
      if (targetUser) {
        // Fetch più messaggi e filtra per utente
        const fetched = await interaction.channel.messages.fetch({ limit: 100 });
        messages = fetched.filter(m => m.author.id === targetUser.id).first(amount);
        messages = Array.isArray(messages) ? messages : [messages].filter(Boolean);
        
        if (messages.length > 0) {
          await interaction.channel.bulkDelete(messages, true);
        }
      } else {
        messages = await interaction.channel.bulkDelete(amount, true);
      }
      
      const deletedCount = messages.size || messages.length || 0;
      
      await interaction.editReply({
        content: `🗑️ Eliminati **${deletedCount}** messaggi${targetUser ? ` di ${targetUser}` : ''}!`
      });
      
      writeLog(`@${interaction.user.tag} ha eliminato ${deletedCount} messaggi in #${interaction.channel.name}`);
      
      // Log nel canale moderazione
      const logConfig = logData[interaction.guild.id];
      if (logConfig?.enabled && logConfig.channelId) {
        const logChannel = interaction.guild.channels.cache.get(logConfig.channelId);
        if (logChannel) {
          const logEmbed = new EmbedBuilder()
            .setTitle('🗑️ Messaggi Eliminati')
            .addFields(
              { name: 'Canale', value: `${interaction.channel}`, inline: true },
              { name: 'Moderatore', value: `${interaction.user}`, inline: true },
              { name: 'Quantità', value: `${deletedCount}`, inline: true }
            )
            .setColor('#FEE75C')
            .setTimestamp();
          
          if (targetUser) {
            logEmbed.addFields({ name: 'Target', value: `${targetUser}`, inline: true });
          }
          
          await logChannel.send({ embeds: [logEmbed] });
        }
      }
    } catch (error) {
      console.error('Errore purge:', error);
      await interaction.editReply({
        content: '❌ Errore durante l\'eliminazione. I messaggi più vecchi di 14 giorni non possono essere eliminati in bulk.'
      });
    }
  }
};
