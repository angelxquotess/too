const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Crea un sondaggio')
    .addStringOption(opt => opt.setName('domanda').setDescription('La domanda del sondaggio').setRequired(true))
    .addStringOption(opt => opt.setName('opzione1').setDescription('Prima opzione').setRequired(true))
    .addStringOption(opt => opt.setName('opzione2').setDescription('Seconda opzione').setRequired(true))
    .addStringOption(opt => opt.setName('opzione3').setDescription('Terza opzione').setRequired(false))
    .addStringOption(opt => opt.setName('opzione4').setDescription('Quarta opzione').setRequired(false))
    .addStringOption(opt => opt.setName('opzione5').setDescription('Quinta opzione').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { pollsData, savePolls } = ctx;
    const question = interaction.options.getString('domanda');
    const options = [];
    
    for (let i = 1; i <= 5; i++) {
      const opt = interaction.options.getString(`opzione${i}`);
      if (opt) options.push({ text: opt, votes: [] });
    }
    
    const pollId = Date.now().toString(36);
    const emojis = ['🍎', '🍊', '🍋', '🍏', '🍇'];
    
    const embed = new EmbedBuilder()
      .setTitle('📊 Sondaggio')
      .setDescription(`**${question}**`)
      .setColor('#9B59B6')
      .addFields(
        options.map((opt, i) => ({
          name: `${emojis[i]} Opzione ${i + 1}`,
          value: `${opt.text}\n└ Voti: 0`,
          inline: false
        }))
      )
      .setFooter({ text: `Creato da ${interaction.user.tag} • ID: ${pollId}` })
      .setTimestamp();
    
    const buttons = new ActionRowBuilder();
    options.forEach((_, i) => {
      buttons.addComponents(
        new ButtonBuilder()
          .setCustomId(`poll_${pollId}_${i}`)
          .setLabel(`${i + 1}`)
          .setEmoji(emojis[i])
          .setStyle(ButtonStyle.Secondary)
      );
    });
    
    const msg = await interaction.reply({ embeds: [embed], components: [buttons], fetchReply: true });
    
    // Salva poll
    if (!pollsData[interaction.guild.id]) pollsData[interaction.guild.id] = [];
    pollsData[interaction.guild.id].push({
      id: pollId,
      question,
      options,
      messageId: msg.id,
      channelId: interaction.channel.id,
      createdBy: interaction.user.id,
      createdAt: Date.now()
    });
    savePolls();
  }
};