import {
    ModalBuilder,
    type BaseInteraction,
    TextInputBuilder,
    ActionRowBuilder,
    TextInputStyle,
    ButtonInteraction,
    CommandInteraction,
    ModalSubmitInteraction,
    ActionRow
} from "discord.js";
import { RegisterModalHandler } from "../../../data/Registry";
import { Events } from "../../../data/Events";
import { CreatePendingStudentVerification, PatchPendingVerification } from "../../../database/gamejam-database";
import { SendVerificationEmail } from "../../../services/email";

export async function hb_init() {
    RegisterModalHandler(Events.Modal.VerifyGuestModal, VerifyGuestModal.submit);
}

export module VerifyGuestModal {
    export async function show(interaction: ButtonInteraction | CommandInteraction) {
        const modal = new ModalBuilder()
            .setCustomId(Events.Modal.VerifyGuestModal)
            .setTitle("Non-UM Student Verification");

        const nameInput = new TextInputBuilder()
            .setCustomId("student-name")
            .setLabel("Full Name")
            .setRequired(true)
            .setPlaceholder("Lorem J. Ipsum")
            .setStyle(TextInputStyle.Short);

        const emailInput = new TextInputBuilder()
            .setCustomId("student-email")
            .setLabel("Student Email Address")
            .setPlaceholder("lorem@ipsum.edu")
            .setRequired(true)
            .setStyle(TextInputStyle.Short);

            const schoolInput = new TextInputBuilder()
            .setCustomId("school-name")
            .setLabel("School Name")
            .setPlaceholder("University of Manitoba")
            .setRequired(true)
            .setStyle(TextInputStyle.Short);

        const ar1 = new ActionRowBuilder<TextInputBuilder>().addComponents(nameInput);
        const ar2 = new ActionRowBuilder<TextInputBuilder>().addComponents(emailInput);
        const ar3 = new ActionRowBuilder<TextInputBuilder>().addComponents(schoolInput);

        modal.addComponents(ar1, ar2, ar3);

        await interaction.showModal(modal);
    }

    export async function submit(interaction: ModalSubmitInteraction) {
        await interaction.reply({
            content: "Submitting your verification request, please wait...",
            ephemeral: true
        });

        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        if (!guildId) {
            await interaction.editReply({ content: "This modal must be run in a server" });
            return;
        }

        const fullName = interaction.fields.getTextInputValue("student-name");
        const email = interaction.fields.getTextInputValue("student-email");
        const school = interaction.fields.getTextInputValue("school-name");


        // check if email format is valid
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
            await interaction.editReply({ content: "Email must be a valid email address." });
            return;
        }

        const record = await CreatePendingStudentVerification(
            guildId,
            userId,
            fullName,
            email,
            school,
        );

        try {
            const name = await SendVerificationEmail(guildId, email, record.id);
            if (name) {
                await PatchPendingVerification(record.id, { name });
            }
        } catch (error) {
            console.error(error);
            await interaction.editReply({
                content:
                    `There was an error while sending the verification email. Please contact ${process.env.BOT_ADMIN} for assistance.`
            });
            return;
        }

        const response = [
            `Thank you! A verification code has been sent to your email (${email}). Once you receive the code you can complete your verification request by entering the following command:`,
            "```",
            `/verify [code]`,
            "```",
            "- If you entered the wrong email address, please resubmit the verification form.",
            `- If you do not receive an email within 30 minutes, contact ${process.env.BOT_ADMIN} for assistance.`
        ].join("\n");

        await interaction.editReply({ content: response });
    }
}
