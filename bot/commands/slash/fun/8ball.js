const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Fai una domanda alla palla magica')
    .addStringOption(opt => opt.setName('domanda').setDescription('La tua domanda').setRequired(true)),
  
  async execute(interaction) {
    const question = interaction.options.getString('domanda');
    
    const responses = [
      // Positive
      '💚 È certo.', '💚 Sicuramente sì.', '💚 Senza dubbio.',
      '💚 Sì, decisamente.', '💚 Puoi contarci.', '💚 Come la vedo io, sì.',
      '💚 Molto probabilmente.', '💚 Outlook positivo.', '💚 Sì.',
      // Neutral
      '🟡 Rispondi più tardi.', '🟡 Meglio non dirtelo ora.', '🟡 Non posso predirlo adesso.',
      '🟡 Concentrati e chiedi ancora.', '🟡 Non contarci.',
      // Negative
      '❤️ La mia risposta è no.', '❤️ Le mie fonti dicono di no.',
      '❤️ Outlook non buono.', '❤️ Molto dubbio.', '❤️ Assolutamente no.'
    ];
    
    const response = responses[Math.floor(Math.random() * responses.length)];
    
    const embed = new EmbedBuilder()
      .setTitle('🎱 Palla Magica')
      .setColor('#9B59B6')
      .addFields(
        { name: '❓ Domanda', value: question },
        { name: '🔮 Risposta', value: response }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};