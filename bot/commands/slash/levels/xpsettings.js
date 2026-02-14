const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('xpsettings')
    .setDescription('Configura il sistema livelli')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('toggle')
      .setDescription('Attiva/disattiva il sistema livelli')
      .addBooleanOption(opt => opt.setName('attivo').setDescription('Attivo').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('channel')
      .setDescription('Imposta canale annunci level up')
      .addChannelOption(opt => opt.setName('canale').setDescription('Canale').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('role')
      .setDescription('Imposta ruolo per livello')
      .addIntegerOption(opt => opt.setName('livello').setDescription('Livello').setRequired(true))
      .addRoleOption(opt => opt.setName('ruolo').setDescription('Ruolo').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('status')
      .setDescription('Mostra configurazione attuale')),
  
  async execute(interaction, ctx) {
    const { levelSettingsData, saveLevelSettings } = ctx;
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    
    if (!levelSettingsData[guildId]) {
      levelSettingsData[guildId] = {
        enabled: false,
        xpPerMessage: { min: 15, max: 25 },
        levelRoles: {}
      };
    }
    
    switch (subcommand) {
      case 'toggle': {
        const enabled = interaction.options.getBoolean('attivo');
        levelSettingsData[guildId].enabled = enabled;
        saveLevelSettings();
        
        await interaction.reply({
          content: enabled ? '✅ Sistema livelli attivato!' : '🔴 Sistema livelli disattivato.',
          ephemeral: true
        });
        break;
      }
      
      case 'channel': {
        const channel = interaction.options.getChannel('canale');
        levelSettingsData[guildId].announceChannelId = channel.id;
        saveLevelSettings();
        
        await interaction.reply({ content: `✅ Canale annunci impostato su ${channel}`, ephemeral: true });
        break;
      }
      
      case 'role': {
        const level = interaction.options.getInteger('livello');
        const role = interaction.options.getRole('ruolo');
        
        if (!levelSettingsData[guildId].levelRoles) levelSettingsData[guildId].levelRoles = {};
        levelSettingsData[guildId].levelRoles[level] = role.id;
        saveLevelSettings();
        
        await interaction.reply({ content: `✅ Ruolo ${role} assegnato al livello ${level}`, ephemeral: true });
        break;
      }
      
      case 'status': {
        const config = levelSettingsData[guildId];
        const levelRoles = Object.entries(config.levelRoles || {})
          .map(([lvl, roleId]) => `Lv. ${lvl}: <@&${roleId}>`)
          .join('\n') || 'Nessuno';
        
        const embed = new EmbedBuilder()
          .setTitle('⚙️ Configurazione Sistema Livelli')
          .setColor(config.enabled ? '#57F287' : '#ED4245')
          .addFields(
            { name: '🟢 Stato', value: config.enabled ? 'Attivo' : 'Disattivo', inline: true },
            { name: '💬 Canale Annunci', value: config.announceChannelId ? `<#${config.announceChannelId}>` : 'Non impostato', inline: true },
            { name: '✨ XP per Messaggio', value: `${config.xpPerMessage?.min || 15}-${config.xpPerMessage?.max || 25}`, inline: true },
            { name: '🎨 Ruoli Livello', value: levelRoles, inline: false }
          )
          .setTimestamp();
        
        await interaction.reply({ embeds: [embed] });
        break;
      }
    }
  }
};