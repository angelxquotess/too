const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Mostra tutti i comandi disponibili')
    .addStringOption(opt => opt
      .setName('categoria')
      .setDescription('Categoria specifica')
      .setRequired(false)
      .addChoices(
        { name: '🛡️ Moderazione', value: 'moderation' },
        { name: '💰 Economia', value: 'economy' },
        { name: '🎮 Fun', value: 'fun' },
        { name: '🔧 Utility', value: 'utility' },
        { name: '🎫 Tickets', value: 'tickets' },
        { name: '🎉 Giveaway', value: 'giveaway' },
        { name: '⭐ Livelli', value: 'levels' },
        { name: '⚙️ Admin', value: 'admin' }
      )),

  async execute(interaction, ctx) {
    const { isEphemeral, client } = ctx;
    const category = interaction.options.getString('categoria');
    
    const categories = {
      moderation: {
        emoji: '🛡️',
        title: 'Moderazione',
        color: '#ED4245',
        commands: [
          { name: '/ban', desc: 'Banna un utente' },
          { name: '/kick', desc: 'Espelli un utente' },
          { name: '/warn', desc: 'Gestisci avvertimenti' },
          { name: '/timeout', desc: 'Metti in timeout' },
          { name: '/untimeout', desc: 'Rimuovi timeout' },
          { name: '/unban', desc: 'Rimuovi ban' },
          { name: '/clear', desc: 'Elimina messaggi con filtri' },
          { name: '/purge', desc: 'Elimina messaggi' },
          { name: '/lock', desc: 'Blocca canale' },
          { name: '/unlock', desc: 'Sblocca canale' },
          { name: '/slowmode', desc: 'Imposta slowmode' }
        ]
      },
      economy: {
        emoji: '💰',
        title: 'Economia',
        color: '#FFD700',
        commands: [
          { name: '/balance', desc: 'Controlla saldo' },
          { name: '/daily', desc: 'Bonus giornaliero' },
          { name: '/work', desc: 'Lavora per monete' },
          { name: '/crime', desc: 'Commetti un crimine' },
          { name: '/deposit', desc: 'Deposita in banca' },
          { name: '/withdraw', desc: 'Preleva dalla banca' },
          { name: '/pay', desc: 'Trasferisci monete' },
          { name: '/rob', desc: 'Deruba qualcuno' },
          { name: '/shop', desc: 'Negozio' },
          { name: '/inventory', desc: 'Inventario' },
          { name: '/slots', desc: 'Slot machine' },
          { name: '/leaderboard', desc: 'Classifica' }
        ]
      },
      fun: {
        emoji: '🎮',
        title: 'Fun',
        color: '#9B59B6',
        commands: [
          { name: '/8ball', desc: 'Palla magica' },
          { name: '/coinflip', desc: 'Lancia moneta' },
          { name: '/dice', desc: 'Lancia dadi' },
          { name: '/rps', desc: 'Sasso carta forbice' },
          { name: '/ship', desc: 'Calcola compatibilità' },
          { name: '/rate', desc: 'Vota qualcosa' },
          { name: '/joke', desc: 'Barzelletta' },
          { name: '/poll', desc: 'Crea sondaggio' },
          { name: '/trivia', desc: 'Quiz' },
          { name: '/meme', desc: 'Meme casuale' },
          { name: '/emojify', desc: 'Testo in emoji' },
          { name: '/choose', desc: 'Scegli tra opzioni' }
        ]
      },
      utility: {
        emoji: '🔧',
        title: 'Utility',
        color: '#3498DB',
        commands: [
          { name: '/avatar', desc: 'Mostra avatar' },
          { name: '/banner', desc: 'Mostra banner' },
          { name: '/serverinfo', desc: 'Info server' },
          { name: '/userinfo', desc: 'Info utente' },
          { name: '/roleinfo', desc: 'Info ruolo' },
          { name: '/profile', desc: 'Profilo utente' },
          { name: '/remind', desc: 'Imposta promemoria' },
          { name: '/embed', desc: 'Crea embed' },
          { name: '/calc', desc: 'Calcolatrice' },
          { name: '/timestamp', desc: 'Genera timestamp' },
          { name: '/afk', desc: 'Stato AFK' },
          { name: '/ping', desc: 'Latenza bot' },
          { name: '/botinfo', desc: 'Info bot' }
        ]
      },
      tickets: {
        emoji: '🎫',
        title: 'Tickets',
        color: '#E91E63',
        commands: [
          { name: '/ticket setup', desc: 'Configura sistema ticket' },
          { name: '/ticket panel', desc: 'Crea pannello ticket' },
          { name: '/ticket close', desc: 'Chiudi ticket' },
          { name: '/ticket add', desc: 'Aggiungi utente' },
          { name: '/ticket remove', desc: 'Rimuovi utente' }
        ]
      },
      giveaway: {
        emoji: '🎉',
        title: 'Giveaway',
        color: '#FF69B4',
        commands: [
          { name: '/giveaway start', desc: 'Avvia giveaway' },
          { name: '/giveaway end', desc: 'Termina giveaway' },
          { name: '/giveaway reroll', desc: 'Riesegui giveaway' }
        ]
      },
      levels: {
        emoji: '⭐',
        title: 'Livelli',
        color: '#9B59B6',
        commands: [
          { name: '/rank', desc: 'Mostra livello' },
          { name: '/xpsettings toggle', desc: 'Attiva/disattiva XP' },
          { name: '/xpsettings channel', desc: 'Canale annunci' },
          { name: '/xpsettings role', desc: 'Ruolo per livello' },
          { name: '/xpsettings status', desc: 'Mostra config' }
        ]
      },
      admin: {
        emoji: '⚙️',
        title: 'Admin',
        color: '#2C3E50',
        commands: [
          { name: '/welcomer', desc: 'Configura benvenuto' },
          { name: '/log', desc: 'Configura log' },
          { name: '/serverstats', desc: 'Statistiche canali' },
          { name: '/autorole', desc: 'Ruoli automatici' },
          { name: '/customcmd', desc: 'Comandi custom' },
          { name: '/announce', desc: 'Annuncio' },
          { name: '/language', desc: 'Cambia lingua' },
          { name: '/publish', desc: 'Risposte pubbliche' }
        ]
      }
    };
    
    if (category && categories[category]) {
      const cat = categories[category];
      const embed = new EmbedBuilder()
        .setTitle(`${cat.emoji} Comandi ${cat.title}`)
        .setColor(cat.color)
        .setDescription(cat.commands.map(c => `\`${c.name}\` - ${c.desc}`).join('\n'))
        .setFooter({ text: `Toothless Bot v3.0.0 • ${client.commands.size} comandi totali` })
        .setTimestamp();
      
      return interaction.reply({ embeds: [embed], ephemeral: isEphemeral });
    }
    
    // Menu principale
    const embed = new EmbedBuilder()
      .setTitle('🐉 Toothless Bot - Comandi')
      .setDescription('Seleziona una categoria dal menu qui sotto o usa `/help <categoria>`')
      .setColor('#5865F2')
      .addFields(
        Object.entries(categories).map(([key, cat]) => ({
          name: `${cat.emoji} ${cat.title}`,
          value: `${cat.commands.length} comandi`,
          inline: true
        }))
      )
      .setFooter({ text: `Toothless Bot v3.0.0 • ${client.commands.size} comandi totali` })
      .setTimestamp();
    
    const selectMenu = new ActionRowBuilder()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('help_menu')
          .setPlaceholder('📚 Seleziona una categoria')
          .addOptions(
            Object.entries(categories).map(([key, cat]) => ({
              label: cat.title,
              description: `${cat.commands.length} comandi`,
              value: key,
              emoji: cat.emoji
            }))
          )
      );
    
    await interaction.reply({ embeds: [embed], components: [selectMenu], ephemeral: isEphemeral });
  }
};
