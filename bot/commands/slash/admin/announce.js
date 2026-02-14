const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Invia un annuncio')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(opt => opt.setName('messaggio').setDescription('Messaggio dell\'annuncio').setRequired(true))
    .addChannelOption(opt => opt.setName('canale').setDescription('Canale (default: corrente)').setRequired(false))
    .addBooleanOption(opt => opt.setName('menzione').setDescription('Menziona @everyone').setRequired(false)),
  
  async execute(interaction) {
    const message = interaction.options.getString('messaggio');
    const channel = interaction.options.getChannel('canale') || interaction.channel;
    const mention = interaction.options.getBoolean('menzione');
    
    const embed = new EmbedBuilder()
      .setTitle('📢 Annuncio')
      .setDescription(message)
      .setColor('#FF6B6B')
      .setFooter({ text: `Annuncio da ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
      .setTimestamp();
    
    const content = mention ? '@everyone' : null;
    
    try {
      await channel.send({ content, embeds: [embed] });
      await interaction.reply({ content: `✅ Annuncio inviato in ${channel}!`, ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: '❌ Errore nell\'invio dell\'annuncio.', ephemeral: true });
    }
  }
};