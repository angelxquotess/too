const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Mostra il profilo di un utente')
    .addUserOption(opt => opt
      .setName('utente')
      .setDescription('Utente da visualizzare')
      .setRequired(false)),

  async execute(interaction, ctx) {
    const { isEphemeral, writeLog, t } = ctx;
    const targetUser = interaction.options.getUser('utente') || interaction.user;
    
    await interaction.deferReply({ ephemeral: isEphemeral });
    
    try {
      // Fetch utente completo per banner
      const fetchedUser = await targetUser.fetch();
      const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
      
      const embed = new EmbedBuilder()
        .setTitle(`👤 ${fetchedUser.username}`)
        .setColor(fetchedUser.accentColor || '#5865F2')
        .setThumbnail(fetchedUser.displayAvatarURL({ dynamic: true, size: 512 }))
        .addFields(
          { name: '🆔 ID', value: `\`${fetchedUser.id}\``, inline: true },
          { name: '📛 Username', value: fetchedUser.username, inline: true },
          { name: '🏷️ Display Name', value: fetchedUser.displayName || fetchedUser.username, inline: true },
          { name: '📅 Account Creato', value: `<t:${Math.floor(fetchedUser.createdTimestamp / 1000)}:F>\n(<t:${Math.floor(fetchedUser.createdTimestamp / 1000)}:R>)`, inline: true }
        );
      
      // Info membro se nel server
      if (member) {
        embed.addFields(
          { name: '📥 Entrato nel Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>\n(<t:${Math.floor(member.joinedTimestamp / 1000)}:R>)`, inline: true },
          { name: '🎭 Nickname', value: member.nickname || 'Nessuno', inline: true }
        );
        
        // Ruoli (max 10)
        const roles = member.roles.cache
          .filter(r => r.id !== interaction.guild.id)
          .sort((a, b) => b.position - a.position)
          .first(10)
          .map(r => r.toString())
          .join(' ');
        
        if (roles) {
          embed.addFields({ name: `🎨 Ruoli (${member.roles.cache.size - 1})`, value: roles || 'Nessuno', inline: false });
        }
      }
      
      // Banner se disponibile
      if (fetchedUser.banner) {
        embed.setImage(fetchedUser.bannerURL({ dynamic: true, size: 1024 }));
      }
      
      // Avatar link
      const avatarURL = fetchedUser.displayAvatarURL({ dynamic: true, size: 4096 });
      embed.addFields({ name: '🖼️ Avatar', value: `[Clicca qui](${avatarURL})`, inline: true });
      
      await interaction.editReply({ embeds: [embed] });
      writeLog(`@${interaction.user.tag} ha visualizzato il profilo di @${targetUser.tag}`);
      
    } catch (error) {
      console.error('Errore profile:', error);
      await interaction.editReply({ content: '❌ Errore nel recuperare il profilo.' });
    }
  }
};
