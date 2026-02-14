const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('choose')
    .setDescription('Scegli casualmente tra più opzioni')
    .addStringOption(opt => opt.setName('opzioni').setDescription('Opzioni separate da virgola').setRequired(true)),
  
  async execute(interaction) {
    const input = interaction.options.getString('opzioni');
    const options = input.split(',').map(o => o.trim()).filter(o => o.length > 0);
    
    if (options.length < 2) {
      return interaction.reply({ content: '❌ Devi fornire almeno 2 opzioni separate da virgola!', ephemeral: true });
    }
    
    const choice = options[Math.floor(Math.random() * options.length)];
    
    const embed = new EmbedBuilder()
      .setTitle('🤔 Ho Scelto!')
      .setColor('#3498DB')
      .addFields(
        { name: '📋 Opzioni', value: options.map((o, i) => `${i + 1}. ${o}`).join('\n') },
        { name: '🎯 Scelta', value: `**${choice}**` }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};