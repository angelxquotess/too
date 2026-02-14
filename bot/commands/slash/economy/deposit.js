const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('deposit')
    .setDescription('Deposita monete in banca')
    .addIntegerOption(opt => opt.setName('quantita').setDescription('Quantità da depositare (0 = tutto)').setMinValue(0).setRequired(true)),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL } = ctx;
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    let amount = interaction.options.getInteger('quantita');
    
    if (amount === 0) amount = data.wallet;
    
    if (amount > data.wallet) {
      return interaction.reply({
        content: `❌ Non hai abbastanza monete nel portafoglio! Hai ${CURRENCY_SYMBOL} ${data.wallet}`,
        ephemeral: true
      });
    }
    
    if (amount <= 0) {
      return interaction.reply({ content: '❌ Devi depositare almeno 1 moneta!', ephemeral: true });
    }
    
    data.wallet -= amount;
    data.bank += amount;
    saveEconomy();
    
    const embed = new EmbedBuilder()
      .setTitle('🏦 Deposito Effettuato')
      .setColor('#5865F2')
      .addFields(
        { name: '💵 Depositato', value: `${CURRENCY_SYMBOL} ${amount.toLocaleString()}`, inline: true },
        { name: '💳 Portafoglio', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true },
        { name: '🏦 Banca', value: `${CURRENCY_SYMBOL} ${data.bank.toLocaleString()}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};