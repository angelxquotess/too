const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Imposta il tuo stato AFK')
    .addStringOption(opt => opt.setName('motivo').setDescription('Motivo AFK').setRequired(false)),
  
  async execute(interaction, ctx) {
    const { afkData, saveAfk } = ctx;
    const reason = interaction.options.getString('motivo') || 'AFK';
    
    afkData[interaction.user.id] = {
      reason,
      timestamp: Date.now()
    };
    saveAfk();
    
    const embed = new EmbedBuilder()
      .setTitle('💤 AFK Impostato')
      .setColor('#748DA6')
      .setDescription(`Sei ora AFK: **${reason}**\n\nSarai rimosso dallo stato AFK quando scriverai un messaggio.`)
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};