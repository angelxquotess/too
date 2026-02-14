const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('Mostra informazioni sul bot'),
  
  async execute(interaction, ctx) {
    const { client } = ctx;
    
    const totalMembers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
    const memUsage = process.memoryUsage();
    
    const embed = new EmbedBuilder()
      .setTitle(`🐲 ${client.user.username}`)
      .setColor('#5865F2')
      .setThumbnail(client.user.displayAvatarURL({ size: 512 }))
      .addFields(
        { name: '📊 Statistiche', value: `🏠 Server: ${client.guilds.cache.size}\n👥 Utenti: ${totalMembers.toLocaleString()}\n💬 Comandi: ${client.commands.size}`, inline: true },
        { name: '⚙️ Sistema', value: `🟢 Uptime: <t:${Math.floor((Date.now() - client.uptime) / 1000)}:R>\n💾 RAM: ${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB\n🛠️ Node: ${process.version}`, inline: true },
        { name: '🔗 Links', value: '[Dashboard](/) • [Supporto](/) • [GitHub](/)', inline: false }
      )
      .setFooter({ text: `Toothless v3.0.0 • Made with ❤️` })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};