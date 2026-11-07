import {
    SlashCommandBuilder,
    CommandInteraction,
    PermissionFlagsBits,
    TextChannel,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder,
} from "discord.js";
import { RegisterCommand } from "../../../data/Registry";
import { Events } from "../../../data/Events";

export async function hb_init() {
    RegisterCommand(command, execute);
}

export const command = new SlashCommandBuilder()
    .setName("post-food-preferences")
    .setDescription("Post the food preferences button to a channel")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption((option) =>
        option
            .setName("channel")
            .setDescription("Channel to post the button in")
            .setRequired(true)
    );

async function execute(interaction: CommandInteraction) {
    if (!interaction.guildId) {
        await interaction.reply({ content: "This command must be run in a server", ephemeral: true });
        return;
    }

    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.options.get("channel")?.channel as TextChannel;
    if (!channel) {
        await interaction.followUp({ content: "Channel not found", ephemeral: true });
        return;
    }

    const btn = new ButtonBuilder()
        .setCustomId(Events.Button.FoodPreferencesSubmit)
        .setLabel("Set Food Preferences")
        .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(btn);

    await channel.send({
        content: "Click the button below to set your dietary preferences and meal attendance for the event.",
        components: [row],
    });

    await interaction.followUp({ content: `Food preferences button posted in <#${channel.id}>`, ephemeral: true });
}
