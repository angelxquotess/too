const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banna un utente dal server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(opt => opt.setName('utente').setDescription('Utente da bannare').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo del ban').setRequired(false))
    .addIntegerOption(opt => opt.setName('giorni').setDescription('Giorni di messaggi da eliminare (0-7)').setMinValue(0).setMaxValue(7).setRequired(false)),
  
  async execute(interaction, ctx) {
    const { logModerationAction, writeLog } = ctx;
    const target = interaction.options.getUser('utente');
    const reason = interaction.options.getString('motivo') || 'Nessun motivo specificato';
    const days = interaction.options.getInteger('giorni') || 0;
    
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    
    if (member) {
      if (!member.bannable) {
        return interaction.reply({ content: '❌ Non posso bannare questo utente (ruolo più alto o owner).', ephemeral: true });
      }
      if (member.roles.highest.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
        return interaction.reply({ content: '❌ Non puoi bannare un utente con ruolo uguale o superiore al tuo.', ephemeral: true });
      }
    }
    
    try {
      await interaction.guild.members.ban(target.id, { reason, deleteMessageDays: days });
      
      const embed = new EmbedBuilder()
        .setTitle('🔨 Utente Bannato')
        .setColor('#ED4245')
        .addFields(
          { name: '👤 Utente', value: `${target.tag} (${target.id})`, inline: true },
          { name: '👮 Moderatore', value: `${interaction.user}`, inline: true },
          { name: '📝 Motivo', value: reason, inline: false }
        )
        .setThumbnail(target.displayAvatarURL())
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      await logModerationAction(interaction.guild, 'ban', interaction.user, target, reason);
      writeLog(`@${interaction.user.tag} ha bannato @${target.tag}: ${reason}`);
      
      // DM all'utente
      target.send(`🔨 Sei stato bannato da **${interaction.guild.name}**\nMotivo: ${reason}`).catch(() => {});
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};