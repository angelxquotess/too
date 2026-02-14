const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slots')
    .setDescription('Gioca alle slot machine')
    .addIntegerOption(opt => opt.setName('scommessa').setDescription('Quantità da scommettere').setMinValue(10).setRequired(true)),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL } = ctx;
    const bet = interaction.options.getInteger('scommessa');
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    if (bet > data.wallet) {
      return interaction.reply({
        content: `❌ Non hai abbastanza monete! Hai ${CURRENCY_SYMBOL} ${data.wallet}`,
        ephemeral: true
      });
    }
    
    const symbols = ['🍒', '🍋', '🍊', '🍇', '⭐', '💎', '7️⃣'];
    const weights = [25, 20, 20, 15, 10, 7, 3]; // Probabilità %
    
    function spin() {
      const rand = Math.random() * 100;
      let cumulative = 0;
      for (let i = 0; i < symbols.length; i++) {
        cumulative += weights[i];
        if (rand < cumulative) return symbols[i];
      }
      return symbols[0];
    }
    
    const results = [spin(), spin(), spin()];
    
    let multiplier = 0;
    let message = '';
    
    // Tutti e 3 uguali
    if (results[0] === results[1] && results[1] === results[2]) {
      const symbol = results[0];
      if (symbol === '7️⃣') {
        multiplier = 10;
        message = '🎰 **JACKPOT!!!** 7️⃣7️⃣7️⃣';
      } else if (symbol === '💎') {
        multiplier = 5;
        message = '💎 **DIAMANTI!** Vincita x5!';
      } else if (symbol === '⭐') {
        multiplier = 3;
        message = '⭐ **STELLE!** Vincita x3!';
      } else {
        multiplier = 2;
        message = `${symbol} **TRIPLA!** Vincita x2!`;
      }
    }
    // Due uguali
    else if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
      multiplier = 0.5;
      message = '✨ Due simboli uguali!';
    }
    // Nessuna vincita
    else {
      multiplier = 0;
      message = '😢 Nessuna vincita...';
    }
    
    const winnings = Math.floor(bet * multiplier);
    const profit = winnings - bet;
    
    data.wallet += profit;
    if (profit > 0) data.totalEarned += profit;
    saveEconomy();
    
    const embed = new EmbedBuilder()
      .setTitle('🎰 Slot Machine')
      .setColor(profit > 0 ? '#57F287' : profit < 0 ? '#ED4245' : '#FEE75C')
      .setDescription(
        `╔══════════╗\n` +
        `║ ${results.join(' │ ')} ║\n` +
        `╚══════════╝\n\n` +
        message
      )
      .addFields(
        { name: '💰 Scommessa', value: `${CURRENCY_SYMBOL} ${bet}`, inline: true },
        { name: profit >= 0 ? '🎉 Vincita' : '💸 Perdita', value: `${CURRENCY_SYMBOL} ${Math.abs(profit)}`, inline: true },
        { name: '💵 Saldo', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};