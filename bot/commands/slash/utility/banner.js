const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('banner')
    .setDescription('Mostra il banner di un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(false)),
  
  async execute(interaction) {
    const targetUser = interaction.options.getUser('utente') || interaction.user;
    
    try {
      const fetchedUser = await targetUser.fetch();
      
      if (!fetchedUser.banner) {
        return interaction.reply({ content: `❌ ${targetUser.username} non ha un banner.`, ephemeral: true });
      }
      
      const bannerUrl = fetchedUser.bannerURL({ dynamic: true, size: 4096 });
      
      const embed = new EmbedBuilder()
        .setTitle(`🏳️ Banner di ${targetUser.username}`)
        .setColor(fetchedUser.accentColor || '#5865F2')
        .setImage(bannerUrl)
        .addFields(
          { name: '🔗 Link', value: `[Clicca qui](${bannerUrl})`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      await interaction.reply({ content: '❌ Errore nel recuperare il banner.', ephemeral: true });
    }
  }
};