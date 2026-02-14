const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('trivia')
    .setDescription('Gioca a trivia!'),
  
  cooldown: 10,
  
  async execute(interaction) {
    const triviaQuestions = [
      { question: 'Qual è il pianeta più grande del sistema solare?', answer: 'giove', options: ['Marte', 'Giove', 'Saturno', 'Nettuno'] },
      { question: 'In che anno è caduto il muro di Berlino?', answer: '1989', options: ['1987', '1989', '1991', '1985'] },
      { question: 'Qual è la capitale dell\'Australia?', answer: 'canberra', options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'] },
      { question: 'Chi ha dipinto la Gioconda?', answer: 'leonardo da vinci', options: ['Michelangelo', 'Leonardo da Vinci', 'Raffaello', 'Caravaggio'] },
      { question: 'Quanti continenti ci sono sulla Terra?', answer: '7', options: ['5', '6', '7', '8'] },
      { question: 'Qual è l\'elemento chimico con simbolo Fe?', answer: 'ferro', options: ['Fluoro', 'Ferro', 'Fosforo', 'Francio'] },
      { question: 'In che anno è stato lanciato Discord?', answer: '2015', options: ['2013', '2015', '2017', '2019'] },
      { question: 'Qual è il fiume più lungo del mondo?', answer: 'nilo', options: ['Nilo', 'Amazzoni', 'Mississippi', 'Yangtze'] },
      { question: 'Chi ha scritto "1984"?', answer: 'george orwell', options: ['Aldous Huxley', 'George Orwell', 'Ray Bradbury', 'H.G. Wells'] },
      { question: 'Qual è la montagna più alta del mondo?', answer: 'everest', options: ['K2', 'Everest', 'Kangchenjunga', 'Lhotse'] }
    ];
    
    const trivia = triviaQuestions[Math.floor(Math.random() * triviaQuestions.length)];
    const shuffledOptions = trivia.options.sort(() => Math.random() - 0.5);
    
    const embed = new EmbedBuilder()
      .setTitle('🧠 Trivia!')
      .setColor('#9B59B6')
      .setDescription(`**${trivia.question}**`)
      .addFields(
        { name: 'Opzioni', value: shuffledOptions.map((opt, i) => `${i + 1}. ${opt}`).join('\n') }
      )
      .setFooter({ text: 'Hai 15 secondi per rispondere!' })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
    
    const filter = m => m.author.id === interaction.user.id;
    const collector = interaction.channel.createMessageCollector({ filter, time: 15000, max: 1 });
    
    collector.on('collect', async m => {
      const answer = m.content.toLowerCase();
      const correctAnswer = trivia.answer.toLowerCase();
      const isCorrect = answer === correctAnswer || 
                        shuffledOptions[parseInt(answer) - 1]?.toLowerCase() === correctAnswer;
      
      const resultEmbed = new EmbedBuilder()
        .setTitle(isCorrect ? '✅ Corretto!' : '❌ Sbagliato!')
        .setColor(isCorrect ? '#57F287' : '#ED4245')
        .setDescription(
          isCorrect ? '🎉 Ben fatto!' : `La risposta corretta era: **${trivia.options.find(o => o.toLowerCase() === correctAnswer)}**`
        )
        .setTimestamp();
      
      await interaction.followUp({ embeds: [resultEmbed] });
    });
    
    collector.on('end', collected => {
      if (collected.size === 0) {
        const timeoutEmbed = new EmbedBuilder()
          .setTitle('⏰ Tempo scaduto!')
          .setColor('#ED4245')
          .setDescription(`La risposta corretta era: **${trivia.options.find(o => o.toLowerCase() === trivia.answer.toLowerCase())}**`)
          .setTimestamp();
        
        interaction.followUp({ embeds: [timeoutEmbed] });
      }
    });
  }
};