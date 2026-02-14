const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('Visualizza il tuo inventario'),
  
  cooldown: 5,
  
  async execute(interaction, ctx) {
    const { getEconomy, CURRENCY_SYMBOL } = ctx;
    const data = getEconomy(interaction.guild.id, interaction.user.id);
    
    if (!data.inventory || data.inventory.length === 0) {
      return interaction.reply({ content: '📦 Il tuo inventario è vuoto! Acquista oggetti con `/shop buy`', ephemeral: true });
    }
    
    const embed = new EmbedBuilder()
      .setTitle(`📦 Inventario di ${interaction.user.username}`)
      .setColor('#5865F2')
      .setDescription(
        data.inventory.map((item, i) => 
          `${i + 1}. **${item.name}** - Acquistato <t:${Math.floor(item.purchasedAt / 1000)}:R>`
        ).join('\n')
      )
      .setFooter({ text: `${data.inventory.length} oggetti` })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};