const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Metti un utente in timeout')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(true))
    .addStringOption(opt => opt.setName('durata').setDescription('Durata (es: 10m, 1h, 1d)').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { parseTime, formatTime, logModerationAction, writeLog } = ctx;
    const target = interaction.options.getUser('utente');
    const durationStr = interaction.options.getString('durata');
    const reason = interaction.options.getString('motivo') || 'Nessun motivo';
    
    const duration = parseTime(durationStr);
    if (!duration || duration > 2419200000) {
      return interaction.reply({ content: '❌ Durata non valida. Max 28 giorni. Usa: 10m, 1h, 1d, etc.', ephemeral: true });
    }
    
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: '❌ Utente non trovato.', ephemeral: true });
    }
    
    if (!member.moderatable) {
      return interaction.reply({ content: '❌ Non posso mettere in timeout questo utente.', ephemeral: true });
    }
    
    try {
      await member.timeout(duration, reason);
      
      const embed = new EmbedBuilder()
        .setTitle('🔇 Timeout')
        .setColor('#E91E63')
        .addFields(
          { name: '👤 Utente', value: `${target}`, inline: true },
          { name: '⏱️ Durata', value: formatTime(duration), inline: true },
          { name: '📝 Motivo', value: reason, inline: false },
          { name: '👮 Moderatore', value: `${interaction.user}`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      await logModerationAction(interaction.guild, 'timeout', interaction.user, target, reason, formatTime(duration));
      
      target.send(`🔇 Sei stato messo in timeout in **${interaction.guild.name}** per ${formatTime(duration)}\nMotivo: ${reason}`).catch(() => {});
      writeLog(`@${interaction.user.tag} ha messo in timeout @${target.tag} per ${formatTime(duration)}`);
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};