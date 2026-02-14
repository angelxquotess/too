const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Controlla il tuo saldo o quello di un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente da controllare').setRequired(false)),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL } = ctx;
    const target = interaction.options.getUser('utente') || interaction.user;
    const data = getEconomy(interaction.guild.id, target.id);
    
    const total = data.wallet + data.bank;
    
    const embed = new EmbedBuilder()
      .setTitle(`${CURRENCY_SYMBOL} Saldo di ${target.username}`)
      .setColor('#FFD700')
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: '💵 Portafoglio', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true },
        { name: '🏦 Banca', value: `${CURRENCY_SYMBOL} ${data.bank.toLocaleString()}`, inline: true },
        { name: '💰 Totale', value: `${CURRENCY_SYMBOL} ${total.toLocaleString()}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};