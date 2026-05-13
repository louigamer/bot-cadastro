const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

module.exports = {

    data: new SlashCommandBuilder()
        .setName('painel')
        .setDescription('Enviar painel de cadastro'),

    async execute(interaction) {

        const embed = new EmbedBuilder()

            .setTitle('📋 Cadastro Delta Force XM')

            .setDescription(
                'Clique no botão abaixo para iniciar seu cadastro.\n\n' +

                '📌 Envie:\n' +
                '• Nickname no jogo\n' +
                '• Screenshot do perfil\n\n' +

                '⚠️ Aguarde aprovação da staff.'
            )

            .setColor('Blue')

            .setImage(
                'https://cdn.discordapp.com/attachments/1439750935848161311/1503869831521505411/Gemini_Generated_Image_kvokwkvokwkvokwk.png?ex=6a04eb6c&is=6a0399ec&hm=a2b5912a2a226c3c82b5398b78e9a79c5c8990fb1937e93e1c36d9f2cf96b899&'
            );

        const botoes = new ActionRowBuilder()

            .addComponents(

                new ButtonBuilder()
                    .setCustomId('abrir_cadastro')
                    .setLabel('Cadastrar')
                    .setStyle(ButtonStyle.Primary)
            );

        await interaction.channel.send({

            embeds: [embed],
            components: [botoes]
        });

        await interaction.reply({

            content: '✅ Painel enviado.',
            ephemeral: true
        });
    }
};