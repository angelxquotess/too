const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timestamp')
    .setDescription('Genera un timestamp Discord')
    .addStringOption(opt => opt.setName('data').setDescription('Data (es: 2024-12-25 o "domani")').setRequired(false))
    .addIntegerOption(opt => opt.setName('ore').setDescription('Ore').setRequired(false))
    .addIntegerOption(opt => opt.setName('minuti').setDescription('Minuti').setRequired(false)),
  
  async execute(interaction) {
    const dateStr = interaction.options.getString('data');
    const hours = interaction.options.getInteger('ore') || 0;
    const minutes = interaction.options.getInteger('minuti') || 0;
    
    let date = new Date();
    
    if (dateStr) {
      const lowerDate = dateStr.toLowerCase();
      if (lowerDate === 'domani') {
        date.setDate(date.getDate() + 1);
      } else if (lowerDate === 'dopodomani') {
        date.setDate(date.getDate() + 2);
      } else {
        const parsed = new Date(dateStr);
        if (isNaN(parsed.getTime())) {
          return interaction.reply({ content: '❌ Data non valida. Usa formato: YYYY-MM-DD o "domani"', ephemeral: true });
        }
        date = parsed;
      }
    }
    
    date.setHours(hours, minutes, 0, 0);
    const timestamp = Math.floor(date.getTime() / 1000);
    
    const formats = [
      { style: 't', name: 'Ora breve', example: `<t:${timestamp}:t>` },
      { style: 'T', name: 'Ora lunga', example: `<t:${timestamp}:T>` },
      { style: 'd', name: 'Data breve', example: `<t:${timestamp}:d>` },
      { style: 'D', name: 'Data lunga', example: `<t:${timestamp}:D>` },
      { style: 'f', name: 'Data e ora breve', example: `<t:${timestamp}:f>` },
      { style: 'F', name: 'Data e ora lunga', example: `<t:${timestamp}:F>` },
      { style: 'R', name: 'Relativo', example: `<t:${timestamp}:R>` }
    ];
    
    const embed = new EmbedBuilder()
      .setTitle('⏰ Generatore Timestamp')
      .setColor('#5865F2')
      .setDescription(`**Timestamp Unix:** \`${timestamp}\``)
      .addFields(
        formats.map(f => ({
          name: `${f.name} (:${f.style})`,
          value: `${f.example}\n\`<t:${timestamp}:${f.style}>\``,
          inline: true
        }))
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};