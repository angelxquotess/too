const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autorole')
    .setDescription('Gestisci ruoli automatici')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(sub => sub
      .setName('add')
      .setDescription('Aggiungi ruolo automatico')
      .addRoleOption(opt => opt.setName('ruolo').setDescription('Ruolo').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('remove')
      .setDescription('Rimuovi ruolo automatico')
      .addRoleOption(opt => opt.setName('ruolo').setDescription('Ruolo').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('list')
      .setDescription('Mostra ruoli automatici')),
  
  async execute(interaction, ctx) {
    const { autoRolesData, saveAutoRoles } = ctx;
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    
    if (!autoRolesData[guildId]) autoRolesData[guildId] = [];
    
    switch (subcommand) {
      case 'add': {
        const role = interaction.options.getRole('ruolo');
        
        if (autoRolesData[guildId].includes(role.id)) {
          return interaction.reply({ content: '❌ Questo ruolo è già nella lista!', ephemeral: true });
        }
        
        autoRolesData[guildId].push(role.id);
        saveAutoRoles();
        
        await interaction.reply({ content: `✅ ${role} verrà assegnato automaticamente ai nuovi membri.`, ephemeral: true });
        break;
      }
      
      case 'remove': {
        const role = interaction.options.getRole('ruolo');
        const index = autoRolesData[guildId].indexOf(role.id);
        
        if (index === -1) {
          return interaction.reply({ content: '❌ Questo ruolo non è nella lista!', ephemeral: true });
        }
        
        autoRolesData[guildId].splice(index, 1);
        saveAutoRoles();
        
        await interaction.reply({ content: `✅ ${role} rimosso dai ruoli automatici.`, ephemeral: true });
        break;
      }
      
      case 'list': {
        const roles = autoRolesData[guildId].map(id => `<@&${id}>`).join('\n') || 'Nessun ruolo configurato';
        
        const embed = new EmbedBuilder()
          .setTitle('🎁 Ruoli Automatici')
          .setColor('#5865F2')
          .setDescription(roles)
          .setTimestamp();
        
        await interaction.reply({ embeds: [embed] });
        break;
      }
    }
  }
};