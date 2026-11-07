import { SlashCommandBuilder, CommandInteraction, PermissionFlagsBits, TextChannel, ButtonBuilder, ButtonStyle, ActionRowBuilder, ButtonInteraction } from "discord.js";
import { RegisterButtonHandler, RegisterCommand } from "../../../data/Registry";
import { GetGuildSettings } from "../../../database/gamejam-database";
import { VerifyStudentModal } from "../../modals/verification/VerifyStudentModal";
import { Events } from "../../../data/Events";
import { VerifyGuestModal } from "../../modals/verification/VerifyGuestModal";

export async function hb_init() {
    RegisterCommand(command, execute);
    RegisterButtonHandler(Events.Button.VerifyStudent, handleVerifyStudent);
    RegisterButtonHandler(Events.Button.VerifyGuest, handleVerifyGuest);
}

const command = new SlashCommandBuilder()
    .setName('populate-verification-channel')
    .setDescription('Add verification buttons to `verification_info_channel_id`')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels);

async function execute(interaction: CommandInteraction) {
    if (!interaction.guildId) {
        await interaction.reply({ content: 'This command must be run in a server', ephemeral: true });
        return;
    }

    await interaction.deferReply({ephemeral: true});

    const guild_id = interaction.guildId;
    const guild_settings = await GetGuildSettings(guild_id)
    
    const verification_channel_id = guild_settings?.verification_info_channel_id ?? null;

    if (!verification_channel_id) {
        await interaction.followUp({ content: 'No verification channel set', ephemeral: true });
        return;
    }

    const verification_channel = await interaction.guild?.channels.fetch(verification_channel_id) as TextChannel;
    if (!verification_channel) {
        await interaction.followUp({ content: 'Verification info channel not found', ephemeral: true });
        return;
    }

    const btnStudent = new ButtonBuilder()
        .setCustomId(Events.Button.VerifyStudent)
        .setLabel('I am a UM Student')
        .setStyle(ButtonStyle.Success);

    const btnGuest = new ButtonBuilder()
        .setCustomId(Events.Button.VerifyGuest)
        .setLabel('I am an external Student')
        .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
        btnStudent,
        btnGuest
    );
    
    verification_channel.send({
        content: 'To gain full access to this server, you must verify provide a valid school email. ' 
                + 'This helps us create a safe space for our community and keep all students accountable.'
                + '\n\nPlease choose the option below which best describes you:',
        components: [row]
    })

    await interaction.followUp({ content: 'Verification buttons added to verification channel', ephemeral: true });
}

async function handleVerifyStudent(interaction: ButtonInteraction) {
    await VerifyStudentModal.show(interaction);
}

async function handleVerifyGuest(interaction: ButtonInteraction) {
    await VerifyGuestModal.show(interaction);
}