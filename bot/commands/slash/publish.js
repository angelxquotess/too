const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('publish')
    .setDescription('Decide se i comandi sono pubblici o effimeri')
    .addStringOption(opt => opt
      .setName('modalita')
      .setDescription('Scegli la modalità')
      .setRequired(true)
      .addChoices(
        { name: '📢 Pubblico - Tutti vedono le risposte', value: 'on' },
        { name: '👁️ Effimero - Solo tu vedi le risposte', value: 'off' }
      )),

  async execute(interaction, ctx) {
    const { publishData, savePublish, t, writeLog } = ctx;
    const mode = interaction.options.getString('modalita');
    const userId = interaction.user.id;
    
    publishData[userId] = mode === 'on';
    savePublish();
    
    const embed = new EmbedBuilder()
      .setTitle('⚙️ Modalità Risposta Aggiornata')
      .setDescription(mode === 'on' 
        ? '📢 I comandi ora saranno **pubblici**.\nTutti potranno vedere le risposte del bot.'
        : '👁️ I comandi ora saranno **effimeri**.\nSolo tu vedrai le risposte del bot.')
      .setColor(mode === 'on' ? '#57F287' : '#5865F2');
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    writeLog(`@${interaction.user.tag} ha impostato publish su ${mode}`);
  }
};
