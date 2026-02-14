const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('crime')
    .setDescription('Commetti un crimine (rischioso!)'),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL, CRIME_MESSAGES, formatTime } = ctx;
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    const now = Date.now();
    const cooldown = 7200000; // 2 ore
    const timeLeft = data.lastCrime + cooldown - now;
    
    if (timeLeft > 0) {
      return interaction.reply({
        content: `⏰ Puoi commettere un crimine tra **${formatTime(timeLeft)}**`,
        ephemeral: true
      });
    }
    
    const crime = CRIME_MESSAGES[Math.floor(Math.random() * CRIME_MESSAGES.length)];
    const success = Math.random() < crime.successRate;
    
    data.lastCrime = now;
    
    if (success) {
      const earnings = Math.floor(Math.random() * (crime.max - crime.min + 1)) + crime.min;
      data.wallet += earnings;
      data.totalEarned += earnings;
      saveEconomy();
      
      const embed = new EmbedBuilder()
        .setTitle('🦹 Crimine Riuscito!')
        .setColor('#57F287')
        .setDescription(`Hai provato a **${crime.crime}** ed è andata bene!`)
        .addFields(
          { name: '💵 Guadagno', value: `${CURRENCY_SYMBOL} ${earnings}`, inline: true },
          { name: '💰 Nuovo Saldo', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    } else {
      const fine = Math.min(crime.fine, data.wallet);
      data.wallet -= fine;
      saveEconomy();
      
      const embed = new EmbedBuilder()
        .setTitle('🚔 Beccato!')
        .setColor('#ED4245')
        .setDescription(`Hai provato a **${crime.crime}** ma sei stato beccato dalla polizia!`)
        .addFields(
          { name: '💸 Multa', value: `${CURRENCY_SYMBOL} ${fine}`, inline: true },
          { name: '💰 Nuovo Saldo', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    }
  }
};