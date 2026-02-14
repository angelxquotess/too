const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Sblocca il canale corrente')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  
  async execute(interaction, ctx) {
    const { writeLog, logData } = ctx;
    
    try {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.id, {
        SendMessages: null
      });
      
      const embed = new EmbedBuilder()
        .setTitle('🔓 Canale Sbloccato')
        .setDescription('Questo canale è stato sbloccato.')
        .setColor('#57F287')
        .addFields({ name: '👮 Moderatore', value: `${interaction.user}` })
        .setTimestamp();
      
      await interaction.reply({ embeds: [embed] });
      writeLog(`@${interaction.user.tag} ha sbloccato #${interaction.channel.name}`);
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};