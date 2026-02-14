const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setprefix')
    .setDescription('Cambia il prefix del bot (per comandi prefix)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(opt => opt.setName('prefix').setDescription('Nuovo prefix').setRequired(true)),
  
  async execute(interaction) {
    // Nota: In questa versione il prefix è globale via .env
    // Questa è una simulazione di funzionalità
    const newPrefix = interaction.options.getString('prefix');
    
    if (newPrefix.length > 5) {
      return interaction.reply({ content: '❌ Il prefix non può superare 5 caratteri.', ephemeral: true });
    }
    
    const embed = new EmbedBuilder()
      .setTitle('⚙️ Prefix')
      .setColor('#5865F2')
      .setDescription(`Il prefix per i comandi prefix è impostato nel file \`.env\`\n\nPer cambiarlo, modifica la variabile \`PREFIX\` nel file di configurazione.\n\nPrefix attuale: \`${process.env.PREFIX || '!'}\``)
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
};