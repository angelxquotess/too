const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Mostra informazioni dettagliate su un utente')
    .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(false)),
  
  async execute(interaction) {
    const targetUser = interaction.options.getUser('utente') || interaction.user;
    
    try {
      const fetchedUser = await targetUser.fetch();
      const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
      
      const badges = fetchedUser.flags?.toArray() || [];
      const badgeEmojis = {
        'Staff': '👨‍💻',
        'Partner': '💜',
        'Hypesquad': '🏠',
        'BugHunterLevel1': '🐛',
        'BugHunterLevel2': '🐛🐛',
        'HypeSquadOnlineHouse1': '🧡', // Bravery
        'HypeSquadOnlineHouse2': '💜', // Brilliance
        'HypeSquadOnlineHouse3': '💚', // Balance
        'PremiumEarlySupporter': '💫',
        'VerifiedDeveloper': '✅',
        'CertifiedModerator': '🛡️',
        'ActiveDeveloper': '👨‍💻'
      };
      
      const userBadges = badges.map(b => badgeEmojis[b] || b).join(' ') || 'Nessuno';
      
      const embed = new EmbedBuilder()
        .setTitle(`👤 ${fetchedUser.username}`)
        .setColor(fetchedUser.accentColor || '#5865F2')
        .setThumbnail(fetchedUser.displayAvatarURL({ dynamic: true, size: 512 }))
        .addFields(
          { name: '🌐 ID', value: `\`${fetchedUser.id}\``, inline: true },
          { name: '📛 Username', value: fetchedUser.username, inline: true },
          { name: '🏷️ Display Name', value: fetchedUser.displayName || fetchedUser.username, inline: true },
          { name: '🎖️ Badge', value: userBadges, inline: true },
          { name: '🤖 Bot', value: fetchedUser.bot ? 'Sì' : 'No', inline: true },
          { name: '📅 Account Creato', value: `<t:${Math.floor(fetchedUser.createdTimestamp / 1000)}:R>`, inline: true }
        );
      
      if (member) {
        embed.addFields(
          { name: '📥 Entrato', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
          { name: '🎭 Nickname', value: member.nickname || 'Nessuno', inline: true },
          { name: '💬 Ruoli', value: `${member.roles.cache.size - 1}`, inline: true }
        );
        
        const topRoles = member.roles.cache
          .filter(r => r.id !== interaction.guild.id)
          .sort((a, b) => b.position - a.position)
          .first(5)
          .map(r => r.toString())
          .join(' ');
        
        if (topRoles) {
          embed.addFields({ name: '🎨 Top Ruoli', value: topRoles, inline: false });
        }
      }
      
      if (fetchedUser.banner) {
        embed.setImage(fetchedUser.bannerURL({ dynamic: true, size: 1024 }));
      }
      
      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      await interaction.reply({ content: '❌ Errore nel recuperare le informazioni.', ephemeral: true });
    }
  }
};