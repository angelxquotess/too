const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Mostra informazioni sul server'),
  
  async execute(interaction) {
    const { guild } = interaction;
    
    await guild.members.fetch();
    
    const owner = await guild.fetchOwner();
    const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;
    const roles = guild.roles.cache.size - 1;
    const emojis = guild.emojis.cache.size;
    const stickers = guild.stickers.cache.size;
    const boosts = guild.premiumSubscriptionCount;
    const boostTier = guild.premiumTier;
    const humans = guild.members.cache.filter(m => !m.user.bot).size;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const online = guild.members.cache.filter(m => m.presence?.status === 'online').size;
    
    const verificationLevels = {
      0: 'Nessuno',
      1: 'Basso',
      2: 'Medio',
      3: 'Alto',
      4: 'Molto Alto'
    };
    
    const embed = new EmbedBuilder()
      .setTitle(`🏠 ${guild.name}`)
      .setColor('#5865F2')
      .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
      .addFields(
        { name: '👑 Owner', value: `${owner.user}`, inline: true },
        { name: '🌐 ID', value: `\`${guild.id}\``, inline: true },
        { name: '📅 Creato', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        { name: `👥 Membri (${guild.memberCount})`, value: `👤 Umani: ${humans}\n🤖 Bot: ${bots}\n🟢 Online: ${online}`, inline: true },
        { name: `💬 Canali (${textChannels + voiceChannels})`, value: `📝 Testo: ${textChannels}\n🔊 Voice: ${voiceChannels}\n📁 Categorie: ${categories}`, inline: true },
        { name: '⚙️ Altro', value: `🎨 Ruoli: ${roles}\n😀 Emoji: ${emojis}\n🎟️ Sticker: ${stickers}`, inline: true },
        { name: '🚀 Boost', value: `⭐ Livello: ${boostTier}\n💫 Boost: ${boosts}`, inline: true },
        { name: '🔐 Verifica', value: verificationLevels[guild.verificationLevel], inline: true }
      )
      .setTimestamp();
    
    if (guild.banner) {
      embed.setImage(guild.bannerURL({ dynamic: true, size: 1024 }));
    }
    
    await interaction.reply({ embeds: [embed] });
  }
};