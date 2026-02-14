const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Blocca il canale corrente impedendo a @everyone di scrivere')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addStringOption(opt => opt
      .setName('motivo')
      .setDescription('Motivo del blocco')
      .setRequired(false)),

  async execute(interaction, ctx) {
    const { isEphemeral, writeLog, logData } = ctx;
    const channel = interaction.channel;
    const reason = interaction.options.getString('motivo') || 'Nessun motivo specificato';
    
    try {
      // Controlla se già bloccato
      const currentPerms = channel.permissionOverwrites.cache.get(interaction.guild.roles.everyone.id);
      if (currentPerms && currentPerms.deny.has('SendMessages')) {
        return await interaction.reply({
          content: '⚠️ Il canale è già bloccato.',
          ephemeral: true
        });
      }
      
      // Blocca il canale
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: false
      });
      
      const embed = new EmbedBuilder()
        .setTitle('🔒 Canale Bloccato')
        .setDescription(`Questo canale è stato bloccato da ${interaction.user}.`)
        .addFields({ name: 'Motivo', value: reason })
        .setColor('#ED4245')
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      writeLog(`@${interaction.user.tag} ha bloccato #${channel.name} - Motivo: ${reason}`);
      
      // Log nel canale moderazione
      const logConfig = logData[interaction.guild.id];
      if (logConfig?.enabled && logConfig.channelId) {
        const logChannel = interaction.guild.channels.cache.get(logConfig.channelId);
        if (logChannel) {
          const logEmbed = new EmbedBuilder()
            .setTitle('🔒 Canale Bloccato')
            .addFields(
              { name: 'Canale', value: `${channel}`, inline: true },
              { name: 'Moderatore', value: `${interaction.user}`, inline: true },
              { name: 'Motivo', value: reason }
            )
            .setColor('#ED4245')
            .setTimestamp();
          await logChannel.send({ embeds: [logEmbed] });
        }
      }
    } catch (error) {
      console.error('Errore lock:', error);
      await interaction.reply({
        content: '❌ Errore durante il blocco del canale.',
        ephemeral: true
      });
    }
  }
};
