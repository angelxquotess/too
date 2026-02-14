const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Trasferisci monete a un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente destinatario').setRequired(true))
    .addIntegerOption(opt => opt.setName('quantita').setDescription('Quantità da trasferire').setMinValue(1).setRequired(true)),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL } = ctx;
    const target = interaction.options.getUser('utente');
    const amount = interaction.options.getInteger('quantita');
    
    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Non puoi pagare te stesso!', ephemeral: true });
    }
    
    const senderData = getEconomy(interaction.guild.id, interaction.user.id);
    const receiverData = getEconomy(interaction.guild.id, target.id);
    
    if (amount > senderData.wallet) {
      return interaction.reply({
        content: `❌ Non hai abbastanza monete! Hai ${CURRENCY_SYMBOL} ${senderData.wallet}`,
        ephemeral: true
      });
    }
    
    senderData.wallet -= amount;
    receiverData.wallet += amount;
    saveEconomy();
    
    const embed = new EmbedBuilder()
      .setTitle('💸 Trasferimento Completato')
      .setColor('#57F287')
      .setDescription(`Hai trasferito **${CURRENCY_SYMBOL} ${amount}** a ${target}!`)
      .addFields(
        { name: '💰 Il tuo saldo', value: `${CURRENCY_SYMBOL} ${senderData.wallet.toLocaleString()}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};