const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Gestisci giveaway')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('start')
      .setDescription('Avvia un giveaway')
      .addStringOption(opt => opt.setName('premio').setDescription('Premio del giveaway').setRequired(true))
      .addStringOption(opt => opt.setName('durata').setDescription('Durata (es: 1h, 1d, 1w)').setRequired(true))
      .addIntegerOption(opt => opt.setName('vincitori').setDescription('Numero di vincitori').setMinValue(1).setMaxValue(10).setRequired(false)))
    .addSubcommand(sub => sub
      .setName('end')
      .setDescription('Termina un giveaway')
      .addStringOption(opt => opt.setName('id_messaggio').setDescription('ID del messaggio giveaway').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('reroll')
      .setDescription('Riesegui un giveaway')
      .addStringOption(opt => opt.setName('id_messaggio').setDescription('ID del messaggio giveaway').setRequired(true))),
  
  async execute(interaction, ctx) {
    const { giveawaysData, saveGiveaways, parseTime, formatTime, writeLog } = ctx;
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    
    if (!giveawaysData[guildId]) giveawaysData[guildId] = [];
    
    switch (subcommand) {
      case 'start': {
        const prize = interaction.options.getString('premio');
        const durationStr = interaction.options.getString('durata');
        const winnersCount = interaction.options.getInteger('vincitori') || 1;
        
        const duration = parseTime(durationStr);
        if (!duration) {
          return interaction.reply({ content: '❌ Formato durata non valido. Usa: 1h, 1d, 1w', ephemeral: true });
        }
        
        const endTime = Date.now() + duration;
        const giveawayId = Date.now().toString(36);
        
        const embed = new EmbedBuilder()
          .setTitle('🎉 GIVEAWAY!')
          .setDescription(`**Premio:** ${prize}`)
          .setColor('#FF69B4')
          .addFields(
            { name: '⏰ Termina', value: `<t:${Math.floor(endTime / 1000)}:R>`, inline: true },
            { name: '🏆 Vincitori', value: `${winnersCount}`, inline: true },
            { name: '🎫 Partecipanti', value: '0', inline: true },
            { name: '👤 Host', value: `${interaction.user}`, inline: true }
          )
          .setFooter({ text: `ID: ${giveawayId}` })
          .setTimestamp(endTime);
        
        const button = new ActionRowBuilder()
          .addComponents(
            new ButtonBuilder()
              .setCustomId(`giveaway_${giveawayId}`)
              .setLabel('Partecipa!')
              .setStyle(ButtonStyle.Success)
              .setEmoji('🎉')
          );
        
        await interaction.reply({ content: '✅ Giveaway creato!', ephemeral: true });
        const msg = await interaction.channel.send({ embeds: [embed], components: [button] });
        
        giveawaysData[guildId].push({
          id: giveawayId,
          messageId: msg.id,
          channelId: interaction.channel.id,
          prize,
          winnersCount,
          endTime,
          hostId: interaction.user.id,
          participants: [],
          ended: false
        });
        saveGiveaways();
        
        writeLog(`@${interaction.user.tag} ha creato un giveaway: ${prize}`);
        break;
      }
      
      case 'end': {
        const messageId = interaction.options.getString('id_messaggio');
        const giveaway = giveawaysData[guildId].find(g => g.messageId === messageId);
        
        if (!giveaway) {
          return interaction.reply({ content: '❌ Giveaway non trovato.', ephemeral: true });
        }
        
        if (giveaway.ended) {
          return interaction.reply({ content: '❌ Questo giveaway è già terminato.', ephemeral: true });
        }
        
        giveaway.endTime = Date.now() - 1000; // Termina immediatamente
        saveGiveaways();
        
        await interaction.reply({ content: '✅ Il giveaway verrà terminato a breve.', ephemeral: true });
        break;
      }
      
      case 'reroll': {
        const messageId = interaction.options.getString('id_messaggio');
        const giveaway = giveawaysData[guildId].find(g => g.messageId === messageId);
        
        if (!giveaway || !giveaway.ended) {
          return interaction.reply({ content: '❌ Giveaway non trovato o non ancora terminato.', ephemeral: true });
        }
        
        const participants = [...giveaway.participants];
        if (participants.length === 0) {
          return interaction.reply({ content: '❌ Non ci sono partecipanti per il reroll.', ephemeral: true });
        }
        
        const winners = [];
        for (let i = 0; i < Math.min(giveaway.winnersCount, participants.length); i++) {
          const winnerIndex = Math.floor(Math.random() * participants.length);
          winners.push(participants.splice(winnerIndex, 1)[0]);
        }
        
        await interaction.reply(`🎉 Nuovi vincitori: ${winners.map(w => `<@${w}>`).join(', ')}\nCongratulazioni per **${giveaway.prize}**!`);
        break;
      }
    }
  }
};