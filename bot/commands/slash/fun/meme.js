const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('meme')
    .setDescription('Genera un meme casuale'),
  
  cooldown: 5,
  
  async execute(interaction) {
    await interaction.deferReply();
    
    try {
      const fetch = (await import('node-fetch')).default;
      const subreddits = ['memes', 'dankmemes', 'me_irl', 'wholesomememes', 'ProgrammerHumor'];
      const subreddit = subreddits[Math.floor(Math.random() * subreddits.length)];
      
      const response = await fetch(`https://meme-api.com/gimme/${subreddit}`);
      const data = await response.json();
      
      if (!data.url) {
        return interaction.editReply({ content: '❌ Non ho trovato meme, riprova!' });
      }
      
      const embed = new EmbedBuilder()
        .setTitle(data.title || 'Meme')
        .setColor('#FF4500')
        .setImage(data.url)
        .setFooter({ text: `👍 ${data.ups || 0} | r/${data.subreddit || subreddit}` })
        .setTimestamp();
      
      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      await interaction.editReply({ content: '❌ Errore nel recuperare il meme.' });
    }
  }
};