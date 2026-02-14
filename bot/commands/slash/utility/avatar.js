const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Mostra l\'avatar di un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(false))
    .addBooleanOption(opt => opt.setName('server').setDescription('Mostra avatar server').setRequired(false)),
  
  async execute(interaction) {
    const user = interaction.options.getUser('utente') || interaction.user;
    const serverAvatar = interaction.options.getBoolean('server');
    
    let avatarUrl;
    if (serverAvatar) {
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      avatarUrl = member?.displayAvatarURL({ dynamic: true, size: 4096 }) || user.displayAvatarURL({ dynamic: true, size: 4096 });
    } else {
      avatarUrl = user.displayAvatarURL({ dynamic: true, size: 4096 });
    }
    
    const embed = new EmbedBuilder()
      .setTitle(`🖼️ Avatar di ${user.username}`)
      .setColor('#5865F2')
      .setImage(avatarUrl)
      .addFields(
        { name: '🔗 Link', value: `[PNG](${user.displayAvatarURL({ format: 'png', size: 4096 })}) • [JPG](${user.displayAvatarURL({ format: 'jpg', size: 4096 })}) • [WEBP](${user.displayAvatarURL({ format: 'webp', size: 4096 })})`, inline: false }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};