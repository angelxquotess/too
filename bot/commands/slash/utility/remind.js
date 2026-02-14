const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remind')
    .setDescription('Imposta un promemoria')
    .addStringOption(opt => opt.setName('tempo').setDescription('Quando (es: 10m, 1h, 1d)').setRequired(true))
    .addStringOption(opt => opt.setName('messaggio').setDescription('Cosa ricordarti').setRequired(true)),
  
  async execute(interaction, ctx) {
    const { remindersData, saveReminders, parseTime, formatTime } = ctx;
    const timeStr = interaction.options.getString('tempo');
    const message = interaction.options.getString('messaggio');
    
    const duration = parseTime(timeStr);
    if (!duration) {
      return interaction.reply({ content: '❌ Formato tempo non valido. Usa: 10s, 5m, 1h, 1d, 1w', ephemeral: true });
    }
    
    if (duration > 604800000) { // 1 settimana
      return interaction.reply({ content: '❌ Il promemoria massimo è di 1 settimana.', ephemeral: true });
    }
    
    const reminder = {
      userId: interaction.user.id,
      channelId: interaction.channel.id,
      guildId: interaction.guild.id,
      message,
      time: Date.now() + duration,
      createdAt: Date.now()
    };
    
    remindersData.push(reminder);
    saveReminders();
    
    const embed = new EmbedBuilder()
      .setTitle('⏰ Promemoria Impostato!')
      .setColor('#57F287')
      .setDescription(`Ti ricorderò: **${message}**`)
      .addFields(
        { name: '⏱️ Tra', value: formatTime(duration), inline: true },
        { name: '📅 A', value: `<t:${Math.floor((Date.now() + duration) / 1000)}:F>`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};