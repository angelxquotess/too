const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('log')
    .setDescription('Configura il canale log per moderatori')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('set')
      .setDescription('Imposta il canale log')
      .addChannelOption(opt => opt
        .setName('canale')
        .setDescription('Canale per i log')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)))
    .addSubcommand(sub => sub
      .setName('disable')
      .setDescription('Disabilita il sistema di log'))
    .addSubcommand(sub => sub
      .setName('status')
      .setDescription('Mostra configurazione attuale')),

  async execute(interaction, ctx) {
    const { logData, saveLog, isEphemeral } = ctx;
    const guildId = interaction.guild.id;
    const subcommand = interaction.options.getSubcommand();
    
    switch (subcommand) {
      case 'set': {
        const channel = interaction.options.getChannel('canale');
        logData[guildId] = { enabled: true, channelId: channel.id };
        saveLog();
        
        await interaction.reply({
          content: `✅ Canale log impostato su ${channel}`,
          ephemeral: isEphemeral
        });
        
        // Invia messaggio di test nel canale log
        try {
          const embed = new EmbedBuilder()
            .setTitle('📋 Sistema Log Attivato')
            .setDescription('Questo canale riceverà i log di moderazione.')
            .setColor('#5865F2')
            .setTimestamp();
          await channel.send({ embeds: [embed] });
        } catch (e) {
          console.error('Errore invio test log:', e);
        }
        break;
      }
      
      case 'disable': {
        if (logData[guildId]) {
          logData[guildId].enabled = false;
          saveLog();
        }
        
        await interaction.reply({
          content: '🔴 Sistema log disabilitato.',
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'status': {
        const config = logData[guildId];
        const embed = new EmbedBuilder()
          .setTitle('⚙️ Configurazione Log')
          .setColor(config?.enabled ? '#57F287' : '#ED4245')
          .addFields(
            { name: 'Stato', value: config?.enabled ? '🟢 Attivo' : '🔴 Disattivo', inline: true },
            { name: 'Canale', value: config?.channelId ? `<#${config.channelId}>` : 'Non impostato', inline: true }
          );
        
        await interaction.reply({ embeds: [embed], ephemeral: isEphemeral });
        break;
      }
    }
  }
};
