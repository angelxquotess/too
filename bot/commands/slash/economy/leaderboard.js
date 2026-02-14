const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Visualizza la classifica')
    .addStringOption(opt => opt.setName('tipo').setDescription('Tipo di classifica').setRequired(true)
      .addChoices(
        { name: '💰 Economia', value: 'economy' },
        { name: '⭐ Livelli', value: 'levels' }
      )),
  
  cooldown: 10,
  
  async execute(interaction, ctx) {
    const { economyData, levelsData, CURRENCY_SYMBOL } = ctx;
    const type = interaction.options.getString('tipo');
    const guildId = interaction.guild.id;
    
    await interaction.deferReply();
    
    if (type === 'economy') {
      const data = economyData[guildId] || {};
      
      const sorted = Object.entries(data)
        .map(([userId, d]) => ({ userId, total: (d.wallet || 0) + (d.bank || 0) }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 10);
      
      if (sorted.length === 0) {
        return interaction.editReply({ content: '❌ Nessun dato economia disponibile.' });
      }
      
      const embed = new EmbedBuilder()
        .setTitle('🏆 Classifica Economia')
        .setColor('#FFD700')
        .setDescription(
          (await Promise.all(sorted.map(async (entry, i) => {
            const user = await interaction.client.users.fetch(entry.userId).catch(() => ({ username: 'Sconosciuto' }));
            const medals = ['🥇', '🥈', '🥉'];
            const medal = medals[i] || `**${i + 1}.**`;
            return `${medal} ${user.username} - ${CURRENCY_SYMBOL} ${entry.total.toLocaleString()}`;
          }))).join('\n')
        )
        .setTimestamp();
      
      await interaction.editReply({ embeds: [embed] });
    } else {
      const data = levelsData[guildId] || {};
      
      const sorted = Object.entries(data)
        .map(([userId, d]) => ({ userId, level: d.level || 0, totalXp: d.totalXp || 0 }))
        .sort((a, b) => b.totalXp - a.totalXp)
        .slice(0, 10);
      
      if (sorted.length === 0) {
        return interaction.editReply({ content: '❌ Nessun dato livelli disponibile.' });
      }
      
      const embed = new EmbedBuilder()
        .setTitle('🏆 Classifica Livelli')
        .setColor('#9B59B6')
        .setDescription(
          (await Promise.all(sorted.map(async (entry, i) => {
            const user = await interaction.client.users.fetch(entry.userId).catch(() => ({ username: 'Sconosciuto' }));
            const medals = ['🥇', '🥈', '🥉'];
            const medal = medals[i] || `**${i + 1}.**`;
            return `${medal} ${user.username} - Lv. ${entry.level} (${entry.totalXp.toLocaleString()} XP)`;
          }))).join('\n')
        )
        .setTimestamp();
      
      await interaction.editReply({ embeds: [embed] });
    }
  }
};