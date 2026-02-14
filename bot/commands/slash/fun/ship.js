const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ship')
    .setDescription('Calcola la compatibilità tra due utenti')
    .addUserOption(opt => opt.setName('utente1').setDescription('Primo utente').setRequired(true))
    .addUserOption(opt => opt.setName('utente2').setDescription('Secondo utente').setRequired(true)),
  
  async execute(interaction) {
    const user1 = interaction.options.getUser('utente1');
    const user2 = interaction.options.getUser('utente2');
    
    // Genera un punteggio "random" ma consistente basato sugli ID
    const seed = (parseInt(user1.id.slice(-4)) + parseInt(user2.id.slice(-4))) % 101;
    const percentage = seed;
    
    let message, color, bar;
    const filledBars = Math.floor(percentage / 10);
    bar = '❤️'.repeat(filledBars) + '🖤'.repeat(10 - filledBars);
    
    if (percentage >= 80) {
      message = '💘 Anime gemelle! Perfetti insieme!';
      color = '#FF69B4';
    } else if (percentage >= 60) {
      message = '💕 Ottima compatibilità!';
      color = '#FF6B6B';
    } else if (percentage >= 40) {
      message = '💛 Buona compatibilità!';
      color = '#FFD93D';
    } else if (percentage >= 20) {
      message = '💙 Compatibilità media...';
      color = '#6BCB77';
    } else {
      message = '💔 Non proprio compatibili...';
      color = '#4D96FF';
    }
    
    const shipName = user1.username.slice(0, Math.ceil(user1.username.length / 2)) + 
                     user2.username.slice(Math.floor(user2.username.length / 2));
    
    const embed = new EmbedBuilder()
      .setTitle('💘 Ship Calculator')
      .setColor(color)
      .setDescription(`${user1} ❤️ ${user2}`)
      .addFields(
        { name: '📊 Compatibilità', value: `**${percentage}%**\n${bar}`, inline: false },
        { name: '💍 Ship Name', value: `**${shipName}**`, inline: true },
        { name: '🔮 Verdetto', value: message, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};