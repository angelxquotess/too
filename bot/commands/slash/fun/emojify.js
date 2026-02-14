const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('emojify')
    .setDescription('Converti il testo in emoji')
    .addStringOption(opt => opt.setName('testo').setDescription('Testo da convertire').setRequired(true)),
  
  async execute(interaction) {
    const text = interaction.options.getString('testo').toLowerCase();
    
    const emojiMap = {
      'a': '🇦', 'b': '🇧', 'c': '🇨', 'd': '🇩', 'e': '🇪',
      'f': '🇫', 'g': '🇬', 'h': '🇭', 'i': '🇮', 'j': '🇯',
      'k': '🇰', 'l': '🇱', 'm': '🇲', 'n': '🇳', 'o': '🇴',
      'p': '🇵', 'q': '🇶', 'r': '🇷', 's': '🇸', 't': '🇹',
      'u': '🇺', 'v': '🇻', 'w': '🇼', 'x': '🇽', 'y': '🇾',
      'z': '🇿', '0': '0️⃣', '1': '1️⃣', '2': '2️⃣', '3': '3️⃣',
      '4': '4️⃣', '5': '5️⃣', '6': '6️⃣', '7': '7️⃣', '8': '8️⃣',
      '9': '9️⃣', ' ': '   ', '!': '❗', '?': '❓', '.': '🔵'
    };
    
    const emojified = text.split('').map(char => emojiMap[char] || char).join('');
    
    if (emojified.length > 2000) {
      return interaction.reply({ content: '❌ Il testo è troppo lungo!', ephemeral: true });
    }
    
    await interaction.reply(emojified);
  }
};