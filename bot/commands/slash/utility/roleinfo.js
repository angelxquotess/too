const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roleinfo')
    .setDescription('Mostra informazioni su un ruolo')
    .addRoleOption(opt => opt.setName('ruolo').setDescription('Il ruolo').setRequired(true)),
  
  async execute(interaction) {
    const role = interaction.options.getRole('ruolo');
    
    const permissions = role.permissions.toArray().map(p => `\`${p}\``).join(', ') || 'Nessuna';
    
    const embed = new EmbedBuilder()
      .setTitle(`🎨 Ruolo: ${role.name}`)
      .setColor(role.hexColor || '#5865F2')
      .addFields(
        { name: '🌐 ID', value: `\`${role.id}\``, inline: true },
        { name: '🎨 Colore', value: role.hexColor || 'Default', inline: true },
        { name: '📍 Posizione', value: `${role.position}`, inline: true },
        { name: '👥 Membri', value: `${role.members.size}`, inline: true },
        { name: '🔔 Menzionabile', value: role.mentionable ? 'Sì' : 'No', inline: true },
        { name: '📌 Separato', value: role.hoist ? 'Sì' : 'No', inline: true },
        { name: '📅 Creato', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '🔒 Permessi', value: permissions.length > 1024 ? permissions.slice(0, 1000) + '...' : permissions, inline: false }
      )
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};