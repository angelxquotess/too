const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('work')
    .setDescription('Lavora per guadagnare monete'),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL, WORK_MESSAGES, formatTime } = ctx;
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    const now = Date.now();
    const cooldown = 3600000; // 1 ora
    const timeLeft = data.lastWork + cooldown - now;
    
    if (timeLeft > 0) {
      return interaction.reply({
        content: `⏰ Puoi lavorare di nuovo tra **${formatTime(timeLeft)}**`,
        ephemeral: true
      });
    }
    
    const job = WORK_MESSAGES[Math.floor(Math.random() * WORK_MESSAGES.length)];
    const earnings = Math.floor(Math.random() * (job.max - job.min + 1)) + job.min;
    
    data.wallet += earnings;
    data.lastWork = now;
    data.totalEarned += earnings;
    saveEconomy();
    
    const embed = new EmbedBuilder()
      .setTitle('💼 Lavoro Completato!')
      .setColor('#5865F2')
      .setDescription(`Hai lavorato come **${job.job}** e hai guadagnato **${CURRENCY_SYMBOL} ${earnings}**!`)
      .addFields(
        { name: '💵 Guadagno', value: `${CURRENCY_SYMBOL} ${earnings}`, inline: true },
        { name: '💰 Nuovo Saldo', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};