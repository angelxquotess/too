const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Controlla la latenza del bot'),
  
  async execute(interaction, ctx) {
    const { client } = ctx;
    
    const sent = await interaction.reply({ content: '🏓 Pinging...', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const apiLatency = Math.round(client.ws.ping);
    
    const embed = new EmbedBuilder()
      .setTitle('🏓 Pong!')
      .setColor(latency < 200 ? '#57F287' : latency < 500 ? '#FEE75C' : '#ED4245')
      .addFields(
        { name: '📡 Latenza', value: `${latency}ms`, inline: true },
        { name: '🔌 API', value: `${apiLatency}ms`, inline: true },
        { name: '🟢 Uptime', value: `<t:${Math.floor((Date.now() - client.uptime) / 1000)}:R>`, inline: true }
      )
      .setTimestamp();
    
    await interaction.editReply({ content: null, embeds: [embed] });
  }
};