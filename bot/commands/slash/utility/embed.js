const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Crea un embed personalizzato')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt => opt.setName('titolo').setDescription('Titolo').setRequired(true))
    .addStringOption(opt => opt.setName('descrizione').setDescription('Descrizione').setRequired(true))
    .addStringOption(opt => opt.setName('colore').setDescription('Colore HEX (es: #FF0000)').setRequired(false))
    .addStringOption(opt => opt.setName('immagine').setDescription('URL immagine').setRequired(false))
    .addStringOption(opt => opt.setName('thumbnail').setDescription('URL thumbnail').setRequired(false))
    .addStringOption(opt => opt.setName('footer').setDescription('Testo footer').setRequired(false)),
  
  async execute(interaction) {
    const title = interaction.options.getString('titolo');
    const description = interaction.options.getString('descrizione');
    const color = interaction.options.getString('colore') || '#5865F2';
    const image = interaction.options.getString('immagine');
    const thumbnail = interaction.options.getString('thumbnail');
    const footer = interaction.options.getString('footer');
    
    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(description)
      .setColor(color)
      .setTimestamp();
    
    if (image) embed.setImage(image);
    if (thumbnail) embed.setThumbnail(thumbnail);
    if (footer) embed.setFooter({ text: footer });
    
    await interaction.reply({ content: '✅ Embed creato!', ephemeral: true });
    await interaction.channel.send({ embeds: [embed] });
  }
};