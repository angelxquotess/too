const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcomer')
    .setDescription('Configura il sistema di benvenuto')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('channel')
      .setDescription('Imposta il canale di benvenuto')
      .addChannelOption(opt => opt
        .setName('canale')
        .setDescription('Canale per i messaggi di benvenuto')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)))
    .addSubcommand(sub => sub
      .setName('message')
      .setDescription('Imposta il messaggio di benvenuto (testo semplice)')
      .addStringOption(opt => opt
        .setName('testo')
        .setDescription('Messaggio ({user} = menzione, {server} = nome server, {memberCount} = numero membri)')
        .setRequired(true)))
    .addSubcommand(sub => sub
      .setName('embed')
      .setDescription('Configura embed di benvenuto')
      .addStringOption(opt => opt
        .setName('titolo')
        .setDescription('Titolo embed ({user} = username)')
        .setRequired(true))
      .addStringOption(opt => opt
        .setName('descrizione')
        .setDescription('Descrizione embed ({user} = menzione, {server} = nome server)')
        .setRequired(true))
      .addStringOption(opt => opt
        .setName('colore')
        .setDescription('Colore HEX (es: #5865F2)')
        .setRequired(false))
      .addStringOption(opt => opt
        .setName('immagine')
        .setDescription('URL immagine grande')
        .setRequired(false))
      .addStringOption(opt => opt
        .setName('thumbnail')
        .setDescription('URL immagine piccola')
        .setRequired(false)))
    .addSubcommand(sub => sub
      .setName('ruolo')
      .setDescription('Imposta ruolo automatico per nuovi membri')
      .addRoleOption(opt => opt
        .setName('ruolo')
        .setDescription('Ruolo da assegnare')
        .setRequired(true)))
    .addSubcommand(sub => sub
      .setName('disable')
      .setDescription('Disabilita il sistema di benvenuto'))
    .addSubcommand(sub => sub
      .setName('status')
      .setDescription('Mostra configurazione attuale')),

  async execute(interaction, ctx) {
    const { welcomeData, saveWelcome, t, isEphemeral, writeLog } = ctx;
    const guildId = interaction.guild.id;
    const subcommand = interaction.options.getSubcommand();
    
    if (!welcomeData[guildId]) {
      welcomeData[guildId] = { enabled: false };
    }
    
    switch (subcommand) {
      case 'channel': {
        const channel = interaction.options.getChannel('canale');
        welcomeData[guildId].channelId = channel.id;
        welcomeData[guildId].enabled = true;
        saveWelcome();
        
        await interaction.reply({
          content: `✅ Canale di benvenuto impostato su ${channel}`,
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'message': {
        const text = interaction.options.getString('testo');
        welcomeData[guildId].message = text;
        welcomeData[guildId].embed = null; // Rimuovi embed se presente
        welcomeData[guildId].enabled = true;
        saveWelcome();
        
        await interaction.reply({
          content: `✅ Messaggio di benvenuto impostato:\n\`\`\`${text}\`\`\``,
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'embed': {
        const title = interaction.options.getString('titolo');
        const description = interaction.options.getString('descrizione');
        const color = interaction.options.getString('colore') || '#5865F2';
        const image = interaction.options.getString('immagine');
        const thumbnail = interaction.options.getString('thumbnail');
        
        welcomeData[guildId].embed = { title, description, color, image, thumbnail };
        welcomeData[guildId].message = null; // Rimuovi messaggio se presente
        welcomeData[guildId].enabled = true;
        saveWelcome();
        
        // Mostra anteprima
        const previewEmbed = new EmbedBuilder()
          .setTitle(title.replace('{user}', interaction.user.username))
          .setDescription(description.replace('{user}', interaction.user.toString()).replace('{server}', interaction.guild.name))
          .setColor(color)
          .setThumbnail(interaction.user.displayAvatarURL());
        
        if (image) previewEmbed.setImage(image);
        if (thumbnail) previewEmbed.setThumbnail(thumbnail);
        
        await interaction.reply({
          content: '✅ Embed di benvenuto configurato! Anteprima:',
          embeds: [previewEmbed],
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'ruolo': {
        const role = interaction.options.getRole('ruolo');
        welcomeData[guildId].roleId = role.id;
        welcomeData[guildId].enabled = true;
        saveWelcome();
        
        await interaction.reply({
          content: `✅ Ruolo di benvenuto impostato: ${role}`,
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'disable': {
        welcomeData[guildId].enabled = false;
        saveWelcome();
        
        await interaction.reply({
          content: '🔴 Sistema di benvenuto disabilitato.',
          ephemeral: isEphemeral
        });
        break;
      }
      
      case 'status': {
        const config = welcomeData[guildId];
        const embed = new EmbedBuilder()
          .setTitle('⚙️ Configurazione Welcomer')
          .setColor(config.enabled ? '#57F287' : '#ED4245')
          .addFields(
            { name: 'Stato', value: config.enabled ? '🟢 Attivo' : '🔴 Disattivo', inline: true },
            { name: 'Canale', value: config.channelId ? `<#${config.channelId}>` : 'Non impostato', inline: true },
            { name: 'Ruolo', value: config.roleId ? `<@&${config.roleId}>` : 'Non impostato', inline: true },
            { name: 'Tipo Messaggio', value: config.embed ? 'Embed' : (config.message ? 'Testo' : 'Non impostato'), inline: true }
          );
        
        await interaction.reply({ embeds: [embed], ephemeral: isEphemeral });
        break;
      }
    }
  }
};
