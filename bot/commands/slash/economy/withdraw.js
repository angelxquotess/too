const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('withdraw')
    .setDescription('Preleva monete dalla banca')
    .addIntegerOption(opt => opt.setName('quantita').setDescription('Quantità da prelevare (0 = tutto)').setMinValue(0).setRequired(true)),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL } = ctx;
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    let amount = interaction.options.getInteger('quantita');
    
    if (amount === 0) amount = data.bank;
    
    if (amount > data.bank) {
      return interaction.reply({
        content: `❌ Non hai abbastanza monete in banca! Hai ${CURRENCY_SYMBOL} ${data.bank}`,
        ephemeral: true
      });
    }
    
    if (amount <= 0) {
      return interaction.reply({ content: '❌ Devi prelevare almeno 1 moneta!', ephemeral: true });
    }
    
    data.bank -= amount;
    data.wallet += amount;
    saveEconomy();
    
    const embed = new EmbedBuilder()
      .setTitle('🏦 Prelievo Effettuato')
      .setColor('#5865F2')
      .addFields(
        { name: '💵 Prelevato', value: `${CURRENCY_SYMBOL} ${amount.toLocaleString()}`, inline: true },
        { name: '💳 Portafoglio', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true },
        { name: '🏦 Banca', value: `${CURRENCY_SYMBOL} ${data.bank.toLocaleString()}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};