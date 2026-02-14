const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('customcmd')
    .setDescription('Gestisci comandi personalizzati')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub
      .setName('add')
      .setDescription('Aggiungi comando')
      .addStringOption(opt => opt.setName('trigger').setDescription('Trigger (es: ciao)').setRequired(true))
      .addStringOption(opt => opt.setName('risposta').setDescription('Risposta').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('remove')
      .setDescription('Rimuovi comando')
      .addStringOption(opt => opt.setName('trigger').setDescription('Trigger').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('list')
      .setDescription('Lista comandi')),
  
  async execute(interaction, ctx) {
    const { customCommandsData, saveCustomCommands } = ctx;
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    
    if (!customCommandsData[guildId]) customCommandsData[guildId] = {};
    
    switch (subcommand) {
      case 'add': {
        const trigger = interaction.options.getString('trigger').toLowerCase();
        const response = interaction.options.getString('risposta');
        
        customCommandsData[guildId][trigger] = response;
        saveCustomCommands();
        
        await interaction.reply({ content: `✅ Comando \`${trigger}\` aggiunto!`, ephemeral: true });
        break;
      }
      
      case 'remove': {
        const trigger = interaction.options.getString('trigger').toLowerCase();
        
        if (!customCommandsData[guildId][trigger]) {
          return interaction.reply({ content: '❌ Comando non trovato.', ephemeral: true });
        }
        
        delete customCommandsData[guildId][trigger];
        saveCustomCommands();
        
        await interaction.reply({ content: `✅ Comando \`${trigger}\` rimosso.`, ephemeral: true });
        break;
      }
      
      case 'list': {
        const commands = Object.keys(customCommandsData[guildId]);
        
        if (commands.length === 0) {
          return interaction.reply({ content: '📋 Nessun comando personalizzato.', ephemeral: true });
        }
        
        const embed = new EmbedBuilder()
          .setTitle('📝 Comandi Personalizzati')
          .setColor('#5865F2')
          .setDescription(commands.map(c => `\`${c}\``).join(', '))
          .setFooter({ text: `${commands.length} comandi` })
          .setTimestamp();
        
        await interaction.reply({ embeds: [embed] });
        break;
      }
    }
  }
};