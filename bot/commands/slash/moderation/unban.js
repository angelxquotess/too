const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Rimuovi il ban di un utente')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(opt => opt.setName('user_id').setDescription('ID dell\'utente da sbannare').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { logModerationAction, writeLog } = ctx;
    const userId = interaction.options.getString('user_id');
    const reason = interaction.options.getString('motivo') || 'Nessun motivo';
    
    try {
      const ban = await interaction.guild.bans.fetch(userId).catch(() => null);
      if (!ban) {
        return interaction.reply({ content: '❌ Utente non bannato o ID non valido.', ephemeral: true });
      }
      
      await interaction.guild.members.unban(userId, reason);
      
      const embed = new EmbedBuilder()
        .setTitle('✅ Ban Rimosso')
        .setColor('#57F287')
        .addFields(
          { name: '👤 Utente', value: `${ban.user.tag} (${userId})`, inline: true },
          { name: '👮 Moderatore', value: `${interaction.user}`, inline: true },
          { name: '📝 Motivo', value: reason, inline: false }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      await logModerationAction(interaction.guild, 'unban', interaction.user, ban.user, reason);
      writeLog(`@${interaction.user.tag} ha sbannato @${ban.user.tag}`);
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};