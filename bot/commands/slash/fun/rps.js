const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Gioca a Sasso Carta Forbice')
    .addStringOption(opt => opt.setName('scelta').setDescription('La tua scelta').setRequired(true)
      .addChoices(
        { name: '🪨 Sasso', value: 'sasso' },
        { name: '📄 Carta', value: 'carta' },
        { name: '✂️ Forbice', value: 'forbice' }
      )),
  
  async execute(interaction) {
    const playerChoice = interaction.options.getString('scelta');
    const choices = ['sasso', 'carta', 'forbice'];
    const botChoice = choices[Math.floor(Math.random() * choices.length)];
    
    const emojis = { sasso: '🪨', carta: '📄', forbice: '✂️' };
    
    let result, color;
    
    if (playerChoice === botChoice) {
      result = '🤝 **Pareggio!**';
      color = '#FEE75C';
    } else if (
      (playerChoice === 'sasso' && botChoice === 'forbice') ||
      (playerChoice === 'carta' && botChoice === 'sasso') ||
      (playerChoice === 'forbice' && botChoice === 'carta')
    ) {
      result = '🎉 **Hai vinto!**';
      color = '#57F287';
    } else {
      result = '😢 **Hai perso!**';
      color = '#ED4245';
    }
    
    const embed = new EmbedBuilder()
      .setTitle('✂️ Sasso Carta Forbice')
      .setColor(color)
      .addFields(
        { name: '👤 Tu', value: `${emojis[playerChoice]} ${playerChoice.charAt(0).toUpperCase() + playerChoice.slice(1)}`, inline: true },
        { name: '🤖 Bot', value: `${emojis[botChoice]} ${botChoice.charAt(0).toUpperCase() + botChoice.slice(1)}`, inline: true },
        { name: '🏆 Risultato', value: result, inline: false }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};