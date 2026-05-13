const {
    Events,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require('discord.js');

const config = require('../config.json');

const cadastros = new Map();

module.exports = {

    name: Events.InteractionCreate,

    async execute(interaction) {

        // COMANDOS
        if (interaction.isChatInputCommand()) {

            const command =
                interaction.client.commands.get(
                    interaction.commandName
                );

            if (!command) return;

            await command.execute(interaction);
        }

        // BOTÕES
        if (interaction.isButton()) {

            // ABRIR MODAL
            if (interaction.customId === 'abrir_cadastro') {

                const modal = new ModalBuilder()
                    .setCustomId('modalCadastro')
                    .setTitle('Cadastro Delta Force');

                const nick = new TextInputBuilder()
                    .setCustomId('nick')
                    .setLabel('Nickname no jogo')
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                modal.addComponents(
                    new ActionRowBuilder()
                        .addComponents(nick)
                );

                return await interaction.showModal(modal);
            }

            const [acao, userId] =
                interaction.customId.split('_');

            const membro =
                await interaction.guild.members.fetch(userId);

            const cadastro =
                cadastros.get(userId);

            // APROVAR
            if (acao === 'aprovar') {

                // ALTERA NICKNAME
                await membro.setNickname(
                    cadastro.nick
                ).catch(() => {});

                // ENTREGA CARGO
                await membro.roles.add(
                    config.cargoAprovado
                );

                // CANAL LOGS
                const logs =
                    interaction.guild.channels.cache.get(
                        config.canalLogs
                    );

                // EMBED APROVADO
                const embedAprovado =
                    new EmbedBuilder()
                        .setTitle('✅ Cadastro Aprovado')
                        .setColor('Green')
                        .addFields(
                            {
                                name: 'Usuário',
                                value: `${membro.user}`
                            },
                            {
                                name: 'Novo Nickname',
                                value: cadastro.nick
                            },
                            {
                                name: 'Aprovado por',
                                value: `${interaction.user}`
                            }
                        )
                        .setImage(
                            `attachment://${cadastro.nomeArquivo}`
                        );

                // ENVIA LOGS
                await logs.send({
                    embeds: [embedAprovado],
                    files: [
                        {
                            attachment: cadastro.imagem,
                            name: cadastro.nomeArquivo
                        }
                    ]
                });

                // REMOVE MENSAGEM STAFF
                await interaction.message
                    .delete()
                    .catch(() => {});

                // DM PLAYER
                await membro.send(
                    '✅ Seu cadastro foi aprovado!'
                );
            }

            // RECUSAR
            if (acao === 'recusar') {

                // REMOVE MENSAGEM STAFF
                await interaction.message
                    .delete()
                    .catch(() => {});

                // DM PLAYER
                await membro.send(
                    '❌ Seu cadastro foi recusado.'
                );
            }
        }

        // MODAL
        if (interaction.isModalSubmit()) {

            if (interaction.customId === 'modalCadastro') {

                const nick =
                    interaction.fields.getTextInputValue('nick');

                cadastros.set(interaction.user.id, {
                    nick
                });

                await interaction.reply({
                    content:
                        '📸 Agora envie uma screenshot do seu perfil do jogo neste canal.',
                    ephemeral: true
                });
            }
        }
    }
};

// SCREENSHOT
module.exports.messageCreate = async (message) => {

    if (message.author.bot) return;

    const cadastro =
        cadastros.get(message.author.id);

    if (!cadastro) return;

    // VERIFICA IMAGEM
    if (message.attachments.size === 0) {

        return message.reply(
            '❌ Você precisa enviar uma screenshot.'
        );
    }

    // PEGA ATTACHMENT
    const attachment =
        message.attachments.first();

    // VERIFICA SE É IMAGEM
    if (
        !attachment.contentType ||
        !attachment.contentType.startsWith('image/')
    ) {

        return message.reply(
            '❌ Envie apenas imagens.'
        );
    }

    // SALVA DADOS
    cadastro.imagem = attachment.url;
    cadastro.nomeArquivo = attachment.name;

    // CANAL STAFF
    const canal =
        message.guild.channels.cache.get(
            config.canalCadastro
        );

    // EMBED CADASTRO
    const embed = new EmbedBuilder()
        .setTitle('📥 Novo Cadastro')
        .setColor('Blue')
        .addFields(
            {
                name: 'Usuário',
                value: `${message.author}`
            },
            {
                name: 'Nickname',
                value: cadastro.nick
            }
        )
        .setImage(
            `attachment://${attachment.name}`
        );

    // BOTÕES
    const botoes = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId(
                    `aprovar_${message.author.id}`
                )
                .setLabel('Aprovar')
                .setStyle(ButtonStyle.Success),

            new ButtonBuilder()
                .setCustomId(
                    `recusar_${message.author.id}`
                )
                .setLabel('Recusar')
                .setStyle(ButtonStyle.Danger)
        );

    // ENVIA STAFF
    await canal.send({
        embeds: [embed],
        components: [botoes],
        files: [attachment]
    });

    // APAGA MENSAGEM PLAYER
    await message.delete().catch(() => {});

    // CONFIRMAÇÃO
    const confirmacao =
        await message.channel.send({
            content:
                '✅ Cadastro enviado para análise.'
        });

    // APAGA CONFIRMAÇÃO
    setTimeout(async () => {

        await confirmacao.delete()
            .catch(() => {});

    }, 5000);
};