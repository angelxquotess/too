const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('language')
    .setDescription('Cambia la lingua del bot (personale)')
    .addStringOption(opt => opt
      .setName('lingua')
      .setDescription('Scegli la lingua')
      .setRequired(true)
      .addChoices(
        { name: '🇮🇹 Italiano', value: 'it' },
        { name: '🇬🇧 English', value: 'en' }
      )),

  async execute(interaction, ctx) {
    const { languageData, saveLanguage, t, writeLog } = ctx;
    const lang = interaction.options.getString('lingua');
    const userId = interaction.user.id;
    
    languageData[userId] = lang;
    saveLanguage();
    
    const messages = {
      it: '🇮🇹 Lingua cambiata in **Italiano**!',
      en: '🇬🇧 Language changed to **English**!'
    };
    
    const embed = new EmbedBuilder()
      .setTitle(lang === 'it' ? '🌐 Lingua Aggiornata' : '🌐 Language Updated')
      .setDescription(messages[lang])
      .setColor('#5865F2');
    
    await interaction.reply({ embeds: [embed], ephemeral: true });
    writeLog(`@${interaction.user.tag} ha cambiato lingua in ${lang}`);
  }
};
