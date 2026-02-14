const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Gestisci i warn degli utenti')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addSubcommand(sub => sub
      .setName('add')
      .setDescription('Aggiungi un warn')
      .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(true))
      .addStringOption(opt => opt.setName('motivo').setDescription('Motivo').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('list')
      .setDescription('Lista warn utente')
      .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('remove')
      .setDescription('Rimuovi un warn')
      .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(true))
      .addIntegerOption(opt => opt.setName('id').setDescription('ID del warn').setRequired(true)))
    .addSubcommand(sub => sub
      .setName('clear')
      .setDescription('Rimuovi tutti i warn')
      .addUserOption(opt => opt.setName('utente').setDescription('Utente').setRequired(true))),
  
  async execute(interaction, ctx) {
    const { warningsData, saveWarnings, logModerationAction, writeLog } = ctx;
    const subcommand = interaction.options.getSubcommand();
    const target = interaction.options.getUser('utente');
    const guildId = interaction.guild.id;
    
    if (!warningsData[guildId]) warningsData[guildId] = {};
    if (!warningsData[guildId][target.id]) warningsData[guildId][target.id] = [];
    
    switch (subcommand) {
      case 'add': {
        const reason = interaction.options.getString('motivo');
        const warn = {
          id: Date.now(),
          moderator: interaction.user.id,
          reason,
          timestamp: Date.now()
        };
        
        warningsData[guildId][target.id].push(warn);
        saveWarnings();
        
        const warnCount = warningsData[guildId][target.id].length;
        
        const embed = new EmbedBuilder()
          .setTitle('⚠️ Warning')
          .setColor('#FFA500')
          .addFields(
            { name: '👤 Utente', value: `${target} (${target.tag})`, inline: true },
            { name: '📊 Warn Totali', value: `${warnCount}`, inline: true },
            { name: '📝 Motivo', value: reason, inline: false },
            { name: '👮 Moderatore', value: `${interaction.user}`, inline: true }
          )
          .setTimestamp();
        
        await interaction.reply({ embeds: [embed] });
        await logModerationAction(interaction.guild, 'warn', interaction.user, target, reason);
        
        target.send(`⚠️ Hai ricevuto un warn in **${interaction.guild.name}**\nMotivo: ${reason}\nWarn totali: ${warnCount}`).catch(() => {});
        writeLog(`@${interaction.user.tag} ha warnato @${target.tag}: ${reason}`);
        break;
      }
      
      case 'list': {
        const warns = warningsData[guildId][target.id];
        
        if (warns.length === 0) {
          return interaction.reply({ content: `✅ ${target} non ha warn.`, ephemeral: true });
        }
        
        const embed = new EmbedBuilder()
          .setTitle(`📋 Warn di ${target.tag}`)
          .setColor('#5865F2')
          .setThumbnail(target.displayAvatarURL())
          .setDescription(warns.map((w, i) => `**#${i + 1}** - <t:${Math.floor(w.timestamp / 1000)}:R>\n└ ${w.reason}\n└ Mod: <@${w.moderator}>`).join('\n\n'))
          .setFooter({ text: `Totale: ${warns.length} warn` });
        
        await interaction.reply({ embeds: [embed] });
        break;
      }
      
      case 'remove': {
        const warnId = interaction.options.getInteger('id') - 1;
        
        if (warnId < 0 || warnId >= warningsData[guildId][target.id].length) {
          return interaction.reply({ content: '❌ ID warn non valido.', ephemeral: true });
        }
        
        warningsData[guildId][target.id].splice(warnId, 1);
        saveWarnings();
        
        await interaction.reply({ content: `✅ Warn #${warnId + 1} rimosso da ${target}.` });
        writeLog(`@${interaction.user.tag} ha rimosso warn da @${target.tag}`);
        break;
      }
      
      case 'clear': {
        const count = warningsData[guildId][target.id].length;
        warningsData[guildId][target.id] = [];
        saveWarnings();
        
        await interaction.reply({ content: `✅ Rimossi ${count} warn da ${target}.` });
        writeLog(`@${interaction.user.tag} ha rimosso tutti i warn da @${target.tag}`);
        break;
      }
    }
  }
};