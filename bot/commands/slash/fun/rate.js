const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rate')
    .setDescription('Dai un voto a qualcosa')
    .addStringOption(opt => opt.setName('cosa').setDescription('Cosa vuoi votare?').setRequired(true)),
  
  async execute(interaction) {
    const thing = interaction.options.getString('cosa');
    const rating = Math.floor(Math.random() * 11);
    
    let emoji, message;
    if (rating >= 9) {
      emoji = '😍';
      message = 'Eccezionale!';
    } else if (rating >= 7) {
      emoji = '😄';
      message = 'Ottimo!';
    } else if (rating >= 5) {
      emoji = '🙂';
      message = 'Nella media.';
    } else if (rating >= 3) {
      emoji = '😕';
      message = 'Potrebbe migliorare...';
    } else {
      emoji = '😬';
      message = 'Yikes...';
    }
    
    const stars = '⭐'.repeat(rating) + '☆'.repeat(10 - rating);
    
    const embed = new EmbedBuilder()
      .setTitle('📊 Rating')
      .setColor('#FF9800')
      .addFields(
        { name: '🎯 Oggetto', value: thing },
        { name: `${emoji} Voto`, value: `**${rating}/10**\n${stars}` },
        { name: '💬 Commento', value: message }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};