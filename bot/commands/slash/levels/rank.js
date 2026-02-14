const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Mostra il tuo livello o quello di un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { getLevelData, xpForLevel, levelsData } = ctx;
    const target = interaction.options.getUser('utente') || interaction.user;
    const data = getLevelData(interaction.guild.id, target.id);
    
    const xpNeeded = xpForLevel(data.level);
    const progress = Math.floor((data.xp / xpNeeded) * 20);
    const progressBar = '█'.repeat(progress) + '░'.repeat(20 - progress);
    
    // Calcola posizione in classifica
    const allUsers = Object.entries(levelsData[interaction.guild.id] || {})
      .sort((a, b) => (b[1].totalXp || 0) - (a[1].totalXp || 0));
    const rank = allUsers.findIndex(([id]) => id === target.id) + 1 || allUsers.length + 1;
    
    const embed = new EmbedBuilder()
      .setTitle(`⭐ Rank di ${target.username}`)
      .setColor('#9B59B6')
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: '🏅 Posizione', value: `#${rank}`, inline: true },
        { name: '📊 Livello', value: `${data.level}`, inline: true },
        { name: '✨ XP Totale', value: `${data.totalXp?.toLocaleString() || 0}`, inline: true },
        { name: `📈 Progresso (${data.xp}/${xpNeeded})`, value: `\`${progressBar}\` ${Math.floor((data.xp / xpNeeded) * 100)}%`, inline: false },
        { name: '💬 Messaggi', value: `${data.messages?.toLocaleString() || 0}`, inline: true }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};