const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rob')
    .setDescription('Prova a derubare un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente da derubare').setRequired(true)),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL, formatTime } = ctx;
    const target = interaction.options.getUser('utente');
    
    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Non puoi derubare te stesso!', ephemeral: true });
    }
    
    if (target.bot) {
      return interaction.reply({ content: '❌ Non puoi derubare un bot!', ephemeral: true });
    }
    
    const robberData = getEconomy(interaction.guild.id, interaction.user.id);
    const victimData = getEconomy(interaction.guild.id, target.id);
    
    const now = Date.now();
    const cooldown = 14400000; // 4 ore
    const timeLeft = robberData.lastRob + cooldown - now;
    
    if (timeLeft > 0) {
      return interaction.reply({
        content: `⏰ Puoi derubare di nuovo tra **${formatTime(timeLeft)}**`,
        ephemeral: true
      });
    }
    
    if (victimData.wallet < 100) {
      return interaction.reply({
        content: `❌ ${target} non ha abbastanza monete nel portafoglio (min. 100).`,
        ephemeral: true
      });
    }
    
    robberData.lastRob = now;
    
    const success = Math.random() < 0.4; // 40% di successo
    
    if (success) {
      const stolen = Math.floor(Math.random() * Math.min(victimData.wallet * 0.5, 1000)) + 50;
      
      victimData.wallet -= stolen;
      robberData.wallet += stolen;
      saveEconomy();
      
      const embed = new EmbedBuilder()
        .setTitle('🦹 Furto Riuscito!')
        .setColor('#57F287')
        .setDescription(`Hai derubato **${target}** e rubato **${CURRENCY_SYMBOL} ${stolen}**!`)
        .addFields(
          { name: '💰 Il tuo saldo', value: `${CURRENCY_SYMBOL} ${robberData.wallet.toLocaleString()}`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    } else {
      const fine = Math.floor(Math.random() * 200) + 100;
      const actualFine = Math.min(fine, robberData.wallet);
      
      robberData.wallet -= actualFine;
      saveEconomy();
      
      const embed = new EmbedBuilder()
        .setTitle('🚔 Beccato!')
        .setColor('#ED4245')
        .setDescription(`Hai provato a derubare **${target}** ma sei stato beccato!`)
        .addFields(
          { name: '💸 Multa', value: `${CURRENCY_SYMBOL} ${actualFine}`, inline: true },
          { name: '💰 Il tuo saldo', value: `${CURRENCY_SYMBOL} ${robberData.wallet.toLocaleString()}`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    }
  }
};