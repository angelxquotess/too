const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Espelle un utente dal server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(opt => opt.setName('utente').setDescription('Utente da espellere').setRequired(true))
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo dell\'espulsione').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { logModerationAction, writeLog } = ctx;
    const target = interaction.options.getUser('utente');
    const reason = interaction.options.getString('motivo') || 'Nessun motivo specificato';
    
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) {
      return interaction.reply({ content: '❌ Utente non trovato nel server.', ephemeral: true });
    }
    
    if (!member.kickable) {
      return interaction.reply({ content: '❌ Non posso espellere questo utente.', ephemeral: true });
    }
    
    if (member.roles.highest.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
      return interaction.reply({ content: '❌ Non puoi espellere un utente con ruolo uguale o superiore.', ephemeral: true });
    }
    
    try {
      target.send(`👢 Sei stato espulso da **${interaction.guild.name}**\nMotivo: ${reason}`).catch(() => {});
      await member.kick(reason);
      
      const embed = new EmbedBuilder()
        .setTitle('👢 Utente Espulso')
        .setColor('#FEE75C')
        .addFields(
          { name: '👤 Utente', value: `${target.tag} (${target.id})`, inline: true },
          { name: '👮 Moderatore', value: `${interaction.user}`, inline: true },
          { name: '📝 Motivo', value: reason, inline: false }
        )
        .setThumbnail(target.displayAvatarURL())
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      await logModerationAction(interaction.guild, 'kick', interaction.user, target, reason);
      writeLog(`@${interaction.user.tag} ha espulso @${target.tag}: ${reason}`);
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};