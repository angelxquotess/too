const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Sistema ticket')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addSubcommand(sub => sub
      .setName('setup')
      .setDescription('Configura il sistema ticket')
      .addChannelOption(opt => opt.setName('categoria').setDescription('Categoria per i ticket').addChannelTypes(ChannelType.GuildCategory).setRequired(true))
      .addRoleOption(opt => opt.setName('ruolo_supporto').setDescription('Ruolo supporto').setRequired(true))
      .addStringOption(opt => opt.setName('messaggio').setDescription('Messaggio di benvenuto').setRequired(false)))
    .addSubcommand(sub => sub
      .setName('panel')
      .setDescription('Crea un pannello per aprire ticket'))
    .addSubcommand(sub => sub
      .setName('close')
      .setDescription('Chiudi il ticket corrente'))
    .addSubcommand(sub => sub
      .setName('add')
      .setDescription('Aggiungi utente al ticket')
      .addUserOption(opt => opt.setName('utente').setDescription('Utente da aggiungere').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('remove')
      .setDescription('Rimuovi utente dal ticket')
      .addUserOption(opt => opt.setName('utente').setDescription('Utente da rimuovere').setRequired(true))),
  
  async execute(interaction, ctx) {
    const { ticketsData, saveTickets, writeLog } = ctx;
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    
    switch (subcommand) {
      case 'setup': {
        const category = interaction.options.getChannel('categoria');
        const supportRole = interaction.options.getRole('ruolo_supporto');
        const welcomeMessage = interaction.options.getString('messaggio') || 'Il nostro team ti risponderà a breve!';
        
        ticketsData[guildId] = {
          enabled: true,
          categoryId: category.id,
          supportRoleId: supportRole.id,
          welcomeMessage
        };
        saveTickets();
        
        const embed = new EmbedBuilder()
          .setTitle('✅ Sistema Ticket Configurato')
          .setColor('#57F287')
          .addFields(
            { name: '📁 Categoria', value: `${category}`, inline: true },
            { name: '👮 Ruolo Supporto', value: `${supportRole}`, inline: true }
          )
          .setTimestamp();
        
        await interaction.reply({ embeds: [embed] });
        writeLog(`@${interaction.user.tag} ha configurato il sistema ticket`);
        break;
      }
      
      case 'panel': {
        const config = ticketsData[guildId];
        if (!config?.enabled) {
          return interaction.reply({ content: '❌ Sistema ticket non configurato! Usa `/ticket setup` prima.', ephemeral: true });
        }
        
        const embed = new EmbedBuilder()
          .setTitle('🎟️ Supporto')
          .setDescription('Clicca il pulsante qui sotto per aprire un ticket di supporto.\n\nIl nostro team ti risponderà il prima possibile!')
          .setColor('#5865F2')
          .setTimestamp();
        
        const button = new ActionRowBuilder()
          .addComponents(
            new ButtonBuilder()
              .setCustomId('ticket_create')
              .setLabel('Apri Ticket')
              .setStyle(ButtonStyle.Primary)
              .setEmoji('🎟️')
          );
        
        await interaction.reply({ content: '✅ Pannello creato!', ephemeral: true });
        await interaction.channel.send({ embeds: [embed], components: [button] });
        break;
      }
      
      case 'close': {
        if (!interaction.channel.name.startsWith('ticket-')) {
          return interaction.reply({ content: '❌ Questo comando può essere usato solo in un ticket!', ephemeral: true });
        }
        
        await interaction.reply('🔒 Chiudendo il ticket in 5 secondi...');
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
        writeLog(`Ticket chiuso: ${interaction.channel.name}`);
        break;
      }
      
      case 'add': {
        if (!interaction.channel.name.startsWith('ticket-')) {
          return interaction.reply({ content: '❌ Questo comando può essere usato solo in un ticket!', ephemeral: true });
        }
        
        const user = interaction.options.getUser('utente');
        await interaction.channel.permissionOverwrites.edit(user.id, {
          ViewChannel: true,
          SendMessages: true
        });
        
        await interaction.reply(`✅ ${user} è stato aggiunto al ticket.`);
        break;
      }
      
      case 'remove': {
        if (!interaction.channel.name.startsWith('ticket-')) {
          return interaction.reply({ content: '❌ Questo comando può essere usato solo in un ticket!', ephemeral: true });
        }
        
        const user = interaction.options.getUser('utente');
        await interaction.channel.permissionOverwrites.delete(user.id);
        
        await interaction.reply(`✅ ${user} è stato rimosso dal ticket.`);
        break;
      }
    }
  }
};