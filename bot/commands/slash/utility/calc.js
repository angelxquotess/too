const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('calc')
    .setDescription('Calcolatrice')
    .addStringOption(opt => opt.setName('espressione').setDescription('Espressione matematica').setRequired(true)),
  
  async execute(interaction) {
    const expression = interaction.options.getString('espressione');
    
    // Sanitizza l'input
    const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
    
    if (!sanitized || sanitized !== expression.replace(/\s/g, '')) {
      return interaction.reply({ content: '❌ Espressione non valida. Usa solo numeri e operatori (+, -, *, /, parentesi).', ephemeral: true });
    }
    
    try {
      const result = Function(`"use strict"; return (${sanitized})`)();
      
      if (!isFinite(result)) {
        return interaction.reply({ content: '❌ Risultato non valido (infinito o NaN).', ephemeral: true });
      }
      
      const embed = new EmbedBuilder()
        .setTitle('🧮 Calcolatrice')
        .setColor('#3498DB')
        .addFields(
          { name: '📝 Espressione', value: `\`${expression}\``, inline: false },
          { name: '✅ Risultato', value: `**${result}**`, inline: false }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      await interaction.reply({ content: '❌ Errore nel calcolo. Verifica l\'espressione.', ephemeral: true });
    }
  }
};