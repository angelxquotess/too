const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dice')
    .setDescription('Lancia uno o più dadi')
    .addIntegerOption(opt => opt.setName('dadi').setDescription('Numero di dadi (1-10)').setMinValue(1).setMaxValue(10).setRequired(false))
    .addIntegerOption(opt => opt.setName('facce').setDescription('Facce del dado (4-100)').setMinValue(4).setMaxValue(100).setRequired(false)),
  
  async execute(interaction) {
    const numDice = interaction.options.getInteger('dadi') || 1;
    const sides = interaction.options.getInteger('facce') || 6;
    
    const rolls = [];
    for (let i = 0; i < numDice; i++) {
      rolls.push(Math.floor(Math.random() * sides) + 1);
    }
    
    const total = rolls.reduce((a, b) => a + b, 0);
    
    const embed = new EmbedBuilder()
      .setTitle('🎲 Lancio Dadi')
      .setColor('#E74C3C')
      .setDescription(`Lancio ${numDice}d${sides}...`)
      .addFields(
        { name: '🎯 Risultati', value: rolls.map(r => `[${r}]`).join(' '), inline: false },
        { name: '📊 Totale', value: `**${total}**`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};