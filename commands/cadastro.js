const {
    SlashCommandBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require('discord.js');

module.exports = {

    data: new SlashCommandBuilder()
        .setName('cadastro')
        .setDescription('Enviar cadastro'),

    async execute(interaction) {

        const modal = new ModalBuilder()
            .setCustomId('modalCadastro')
            .setTitle('Cadastro Delta Force');

        const nick = new TextInputBuilder()
            .setCustomId('nick')
            .setLabel('Nickname no jogo')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(nick)
        );

        await interaction.showModal(modal);
    }
};