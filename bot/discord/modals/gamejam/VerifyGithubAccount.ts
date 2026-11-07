// import {
//     ModalBuilder,
//     type BaseInteraction,
//     TextInputBuilder,
//     ActionRowBuilder,
//     TextInputStyle,
//     ButtonInteraction,
//     CommandInteraction,
//     ModalSubmitInteraction,
//     ActionRow,
//     ButtonBuilder,
//     ButtonStyle
// } from "discord.js";
// import { RegisterButtonHandler, RegisterModalHandler } from "../../../data/Registry";
// import { Events } from "../../../data/Events";
// import GithubUserEmbed from "../../../templates/embeds/GithubUserEmbed";
// import { getUser } from "../../../github/github";
// import { AddGithubToVerifiedUser } from "../../../database/gamejam-database";
// import type { GithubAccount } from "../../../models/GithubAccount";

// let ghUser: GithubAccount;
// let ghUserName: string;

// export async function hb_init() {
//     RegisterModalHandler(Events.Modal.VerifyGithubAccount, VerifyGithubAccount.submit);
//     RegisterButtonHandler(Events.Button.YesGithub, VerifyGithubAccount.handleYesGithub);
//     RegisterButtonHandler(Events.Button.NoGithub, VerifyGithubAccount.show);
// }

// export module VerifyGithubAccount {
//     export async function show(interaction: ButtonInteraction | CommandInteraction) {
//         const modal = new ModalBuilder()
//             .setCustomId(Events.Modal.VerifyGithubAccount)
//             .setTitle("GitHub Account Linking");

//         const githubUsername = new TextInputBuilder()
//             .setCustomId("github-username")
//             .setLabel("GitHub Username")
//             .setRequired(true)
//             .setPlaceholder("octocat")
//             .setStyle(TextInputStyle.Short);

//         const ar1 = new ActionRowBuilder<TextInputBuilder>().addComponents(githubUsername);

//         modal.addComponents(ar1);

//         await interaction.showModal(modal);
//     }

//     export async function submit(interaction: ModalSubmitInteraction) {
//         await interaction.reply({
//             content: "Submitting your link request, please wait...",
//             ephemeral: true
//         });

//         const guildId = interaction.guildId;

//         if (!guildId) {
//             await interaction.editReply({ content: "This modal must be run in a server" });
//             return;
//         }

//         const githubUsername = interaction.fields.getTextInputValue("github-username");

//         if (!githubUsername) {
//             await interaction.editReply({ content: "Please enter a GitHub username" });
//             return;
//         }

//         const ghUser = await getUser(githubUsername);

//         if (!ghUser) {
//             await interaction.editReply({ content: "GitHub user not found" });
//             return;
//         }

//         ghUserName = githubUsername;

//         const embed = await GithubUserEmbed(ghUser);

//         const change = new ButtonBuilder()
// 			.setCustomId(Events.Button.NoGithub)
// 			.setLabel('Change Accounts')
// 			.setStyle(ButtonStyle.Danger);

// 		const confirm = new ButtonBuilder()
// 			.setCustomId(Events.Button.YesGithub)
// 			.setLabel('Confirm Account')
// 			.setStyle(ButtonStyle.Success);

//         const row = new ActionRowBuilder<ButtonBuilder>()
// 			.addComponents(confirm, change);


//         await interaction.editReply({ embeds: [embed], components: [row] });

//         const response = [
//             `Is this your account?`
//         ].join("\n");

//         await interaction.editReply({ content: response });
//     }

//     export async function handleYesGithub(interaction: ButtonInteraction) {
//         if (!interaction.guildId) {
//             await interaction.reply({ content: "This button must be run in a server", ephemeral: true });
//             return;
//         }

//         // Add user to database
//         await AddGithubToVerifiedUser(interaction.guildId, interaction.user.id, ghUserName);

//         await interaction.reply({ content: "Account confirmed", ephemeral: true });
//     }
// }
