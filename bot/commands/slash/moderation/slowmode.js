const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Imposta lo slowmode del canale')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(opt => opt.setName('secondi').setDescription('Secondi (0 per disattivare)').setMinValue(0).setMaxValue(21600).setRequired(true)),
  
  async execute(interaction, ctx) {
    const { writeLog } = ctx;
    const seconds = interaction.options.getInteger('secondi');
    
    try {
      await interaction.channel.setRateLimitPerUser(seconds);
      
      if (seconds === 0) {
        await interaction.reply({ content: '✅ Slowmode disattivato.', ephemeral: true });
      } else {
        await interaction.reply({ content: `✅ Slowmode impostato a **${seconds}** secondi.`, ephemeral: true });
      }
      
      writeLog(`@${interaction.user.tag} ha impostato slowmode ${seconds}s in #${interaction.channel.name}`);
    } catch (error) {
      await interaction.reply({ content: `❌ Errore: ${error.message}`, ephemeral: true });
    }
  }
};