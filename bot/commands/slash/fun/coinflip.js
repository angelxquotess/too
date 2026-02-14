const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('coinflip')
    .setDescription('Lancia una moneta'),
  
  async execute(interaction) {
    const result = Math.random() < 0.5 ? 'Testa' : 'Croce';
    const emoji = result === 'Testa' ? '🪙' : '💰';
    
    const embed = new EmbedBuilder()
      .setTitle('🪙 Lancio Moneta')
      .setDescription(`La moneta gira...`)
      .setColor('#FFD700')
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
    
    setTimeout(async () => {
      embed.setDescription(`${emoji} **${result}!**`);
      await interaction.editReply({ embeds: [embed] });
    }, 1500);
  }
};