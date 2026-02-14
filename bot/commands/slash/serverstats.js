const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverstats')
    .setDescription('Configura i canali statistiche del server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('setup')
      .setDescription('Configura i canali statistiche')
      .addChannelOption(opt => opt
        .setName('categoria')
        .setDescription('Categoria per i canali statistiche')
        .addChannelTypes(ChannelType.GuildCategory)
        .setRequired(true))
      .addBooleanOption(opt => opt
        .setName('voice_channels')
        .setDescription('Mostra contatore canali vocali')
        .setRequired(false))
      .addBooleanOption(opt => opt
        .setName('text_channels')
        .setDescription('Mostra contatore canali testuali')
        .setRequired(false))
      .addBooleanOption(opt => opt
        .setName('members_only')
        .setDescription('Mostra contatore solo membri (no bot)')
        .setRequired(false))
      .addBooleanOption(opt => opt
        .setName('all_members')
        .setDescription('Mostra contatore tutti i membri')
        .setRequired(false))
      .addBooleanOption(opt => opt
        .setName('only_bots')
        .setDescription('Mostra contatore solo bot')
        .setRequired(false)))
    .addSubcommand(sub => sub
      .setName('disable')
      .setDescription('Disabilita le statistiche server'))
    .addSubcommand(sub => sub
      .setName('status')
      .setDescription('Mostra statistiche attuali')),

  async execute(interaction, ctx) {
    const { serverstatsData, saveServerstats, isEphemeral, writeLog } = ctx;
    const guildId = interaction.guild.id;
    const subcommand = interaction.options.getSubcommand();
    
    switch (subcommand) {
      case 'setup': {
        await interaction.deferReply({ ephemeral: isEphemeral });
        
        const category = interaction.options.getChannel('categoria');
        const options = {
          voiceChannels: interaction.options.getBoolean('voice_channels'),
          textChannels: interaction.options.getBoolean('text_channels'),
          membersOnly: interaction.options.getBoolean('members_only'),
          allMembers: interaction.options.getBoolean('all_members'),
          onlyBots: interaction.options.getBoolean('only_bots')
        };
        
        // Crea canali vocali per le statistiche
        const channels = {};
        const guild = interaction.guild;
        await guild.members.fetch();
        
        const stats = {
          voiceChannels: guild.channels.cache.filter(c => c.type === 2).size,
          textChannels: guild.channels.cache.filter(c => c.type === 0).size,
          membersOnly: guild.members.cache.filter(m => !m.user.bot).size,
          allMembers: guild.memberCount,
          onlyBots: guild.members.cache.filter(m => m.user.bot).size
        };
        
        try {
          if (options.voiceChannels) {
            const ch = await guild.channels.create({
              name: `🔊 Voice: ${stats.voiceChannels}`,
              type: ChannelType.GuildVoice,
              parent: category.id,
              permissionOverwrites: [{ id: guild.roles.everyone.id, deny: ['Connect'] }]
            });
            channels.voiceChannels = ch.id;
          }
          
          if (options.textChannels) {
            const ch = await guild.channels.create({
              name: `💬 Text: ${stats.textChannels}`,
              type: ChannelType.GuildVoice,
              parent: category.id,
              permissionOverwrites: [{ id: guild.roles.everyone.id, deny: ['Connect'] }]
            });
            channels.textChannels = ch.id;
          }
          
          if (options.membersOnly) {
            const ch = await guild.channels.create({
              name: `👥 Membri: ${stats.membersOnly}`,
              type: ChannelType.GuildVoice,
              parent: category.id,
              permissionOverwrites: [{ id: guild.roles.everyone.id, deny: ['Connect'] }]
            });
            channels.membersOnly = ch.id;
          }
          
          if (options.allMembers) {
            const ch = await guild.channels.create({
              name: `📊 Totali: ${stats.allMembers}`,
              type: ChannelType.GuildVoice,
              parent: category.id,
              permissionOverwrites: [{ id: guild.roles.everyone.id, deny: ['Connect'] }]
            });
            channels.allMembers = ch.id;
          }
          
          if (options.onlyBots) {
            const ch = await guild.channels.create({
              name: `🤖 Bot: ${stats.onlyBots}`,
              type: ChannelType.GuildVoice,
              parent: category.id,
              permissionOverwrites: [{ id: guild.roles.everyone.id, deny: ['Connect'] }]
            });
            channels.onlyBots = ch.id;
          }
          
          serverstatsData[guildId] = {
            enabled: true,
            categoryId: category.id,
            channels
          };
          saveServerstats();
          
          const embed = new EmbedBuilder()
            .setTitle('📊 Server Stats Configurate')
            .setDescription(`Canali statistiche creati nella categoria ${category}`)
            .setColor('#57F287')
            .addFields({ name: 'Canali Creati', value: Object.keys(channels).length.toString(), inline: true });
          
          await interaction.editReply({ embeds: [embed] });
          writeLog(`@${interaction.user.tag} ha configurato serverstats`);
          
        } catch (error) {
          console.error('Errore setup serverstats:', error);
          await interaction.editReply({ content: '❌ Errore durante la creazione dei canali.' });
        }
        break;
      }
      
      case 'disable': {
        if (serverstatsData[guildId]) {
          serverstatsData[guildId].enabled = false;
          saveServerstats();
        }
        
        await interaction.reply({
          content: '🔴 Server stats disabilitate. I canali non verranno più aggiornati.',
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'status': {
        const guild = interaction.guild;
        await guild.members.fetch();
        
        const embed = new EmbedBuilder()
          .setTitle(`📊 Statistiche di ${guild.name}`)
          .setColor('#5865F2')
          .setThumbnail(guild.iconURL({ dynamic: true }))
          .addFields(
            { name: '🔊 Canali Vocali', value: guild.channels.cache.filter(c => c.type === 2).size.toString(), inline: true },
            { name: '💬 Canali Testuali', value: guild.channels.cache.filter(c => c.type === 0).size.toString(), inline: true },
            { name: '📁 Categorie', value: guild.channels.cache.filter(c => c.type === 4).size.toString(), inline: true },
            { name: '👥 Solo Membri', value: guild.members.cache.filter(m => !m.user.bot).size.toString(), inline: true },
            { name: '📊 Tutti', value: guild.memberCount.toString(), inline: true },
            { name: '🤖 Solo Bot', value: guild.members.cache.filter(m => m.user.bot).size.toString(), inline: true }
          )
          .setFooter({ text: `ID: ${guild.id}` })
          .setTimestamp();
        
        await interaction.reply({ embeds: [embed], ephemeral: isEphemeral });
        break;
      }
    }
  }
};
