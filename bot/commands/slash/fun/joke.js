const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('joke')
    .setDescription('Racconta una barzelletta'),
  
  async execute(interaction) {
    const jokes = [
      { setup: 'Perché i programmatori confondono Halloween e Natale?', punchline: 'Perché Oct 31 = Dec 25!' },
      { setup: 'Cosa dice un pesce quando sbatte contro un muro?', punchline: 'Dam!' },
      { setup: 'Perché lo scheletro non è andato alla festa?', punchline: 'Non aveva nessun BODY con cui andarci!' },
      { setup: 'Cosa fa un gatto in spiaggia?', punchline: 'Fa le fusa di sabbia!' },
      { setup: 'Perché i matematici sono tristi?', punchline: 'Hanno troppi problemi!' },
      { setup: 'Cosa dice un computer affamato?', punchline: 'Dammi un byte!' },
      { setup: 'Perché gli sviluppatori odiano la natura?', punchline: 'Ha troppi bug!' },
      { setup: 'Cosa fa un informatico al ristorante?', punchline: 'Ordina un menu a tendina!' },
      { setup: 'Perché Java non va mai in palestra?', punchline: 'Perché ha già le classi!' },
      { setup: 'Quanti programmatori servono per cambiare una lampadina?', punchline: 'Nessuno, è un problema hardware!' }
    ];
    
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    
    const embed = new EmbedBuilder()
      .setTitle('🤡 Barzelletta')
      .setColor('#F1C40F')
      .addFields(
        { name: '❓', value: joke.setup },
        { name: '😂', value: `||${joke.punchline}||` }
      )
      .setFooter({ text: 'Clicca per rivelare la risposta!' })
      .setTimestamp();
    
    await interaction.reply({ embeds: [embed] });
  }
};