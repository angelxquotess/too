const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('shop')
    .setDescription('Visualizza o acquista dal negozio')
    .addSubcommand(sub => sub.setName('view').setDescription('Visualizza il negozio'))
    .addSubcommand(sub => sub
      .setName('buy')
      .setDescription('Acquista un oggetto')
      .addStringOption(opt => opt.setName('oggetto').setDescription('ID dell\'oggetto').setRequired(true))),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, saveEconomy, CURRENCY_SYMBOL, SHOP_ITEMS } = ctx;
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'view') {
      const embed = new EmbedBuilder()
        .setTitle('🛒 Negozio Toothless')
        .setColor('#5865F2')
        .setDescription('Usa `/shop buy <id>` per acquistare!\n\n' + 
          SHOP_ITEMS.map(item => 
            `**${item.name}** - ${CURRENCY_SYMBOL} ${item.price.toLocaleString()}\n` +
            `└ ID: \`${item.id}\` | ${item.description}`
          ).join('\n\n')
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    } else {
      const itemId = interaction.options.getString('oggetto').toLowerCase();
      const item = SHOP_ITEMS.find(i => i.id === itemId);
      
      if (!item) {
        return interaction.reply({ content: '❌ Oggetto non trovato! Usa `/shop view` per vedere gli oggetti.', ephemeral: true });
      }
      
      const data = getEconomy(interaction.guild.id, interaction.user.id);
      
      if (data.wallet < item.price) {
        return interaction.reply({
          content: `❌ Non hai abbastanza monete! Hai ${CURRENCY_SYMBOL} ${data.wallet}, ti servono ${CURRENCY_SYMBOL} ${item.price}`,
          ephemeral: true
        });
      }
      
      data.wallet -= item.price;
      data.totalSpent = (data.totalSpent || 0) + item.price;
      
      if (!data.inventory) data.inventory = [];
      data.inventory.push({ id: item.id, name: item.name, purchasedAt: Date.now() });
      
      saveEconomy();
      
      const embed = new EmbedBuilder()
        .setTitle('✅ Acquisto Completato!')
        .setColor('#57F287')
        .setDescription(`Hai acquistato **${item.name}**!`)
        .addFields(
          { name: '💸 Costo', value: `${CURRENCY_SYMBOL} ${item.price.toLocaleString()}`, inline: true },
          { name: '💰 Saldo', value: `${CURRENCY_SYMBOL} ${data.wallet.toLocaleString()}`, inline: true }
        )
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
    }
  }
};