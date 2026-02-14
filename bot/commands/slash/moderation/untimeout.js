const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('untimeout')
    .setDescription('Rimuovi il timeout da un utente')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { logModerationAction, writeLog } = ctx;
    const target = interaction.options.getUser('utente');
    const reason = interaction.options.getString('motivo') || 'Nessun motivo';
    
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: '❌ Utente non trovato.', ephemeral: true });
    }
    
    if (!member.isCommunicationDisabled()) {
      return interaction.reply({ content: '❌ L\'utente non è in timeout.', ephemeral: true });
    }
    
    try {
      await member.timeout(null, reason);
      
      const embed = new EmbedBuilder()
        .setTitle('🔊 Timeout Rimosso')
        .setColor('#57F287')
        .addFields(
          { name: '👤 Utente', value: `${target}`, inline: true },
          { name: '👮 Moderatore', value: `${interaction.user}`, inline: true },
          { name: '📝 Motivo', value: reason, inline: false }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      await logModerationAction(interaction.guild, 'unmute', interaction.user, target, reason);
      writeLog(`@${interaction.user.tag} ha rimosso timeout da @${target.tag}`);
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};