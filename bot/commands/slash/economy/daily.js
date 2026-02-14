const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Riscuoti il tuo bonus giornaliero'),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL, DAILY_AMOUNT, formatTime } = ctx;
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    const now = Date.now();
    const cooldown = 86400000; // 24 ore
    const timeLeft = data.lastDaily + cooldown - now;
    
    if (timeLeft > 0) {
      return interaction.reply({
        content: `⏰ Puoi reclamare il tuo daily tra **${formatTime(timeLeft)}**`,
        ephemeral: true
      });
    }
    
    // Bonus streak
    const daysSinceLastDaily = Math.floor((now - data.lastDaily) / 86400000);
    let streak = data.streak || 0;
    
    if (daysSinceLastDaily <= 2) {
      streak++;
    } else {
      streak = 1;
    }
    
    const streakBonus = Math.min(streak * 50, 500); // Max 500 bonus
    const totalAmount = DAILY_AMOUNT + streakBonus;
    
    data.wallet += totalAmount;
    data.lastDaily = now;
    data.streak = streak;
    data.totalEarned += totalAmount;
    saveEconomy();
    
    const embed = new EmbedBuilder()
      .setTitle('🎁 Daily Bonus!')
      .setColor('#57F287')
      .setDescription(`Hai ricevuto **${CURRENCY_SYMBOL} ${totalAmount.toLocaleString()}**!`)
      .addFields(
        { name: '💰 Base', value: `${CURRENCY_SYMBOL} ${DAILY_AMOUNT}`, inline: true },
        { name: '🔥 Streak Bonus', value: `${CURRENCY_SYMBOL} ${streakBonus}`, inline: true },
        { name: '📅 Streak', value: `${streak} giorni`, inline: true },
        { name: '💵 Nuovo Saldo', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: false }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};