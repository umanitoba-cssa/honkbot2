import {
    ModalBuilder,
    TextInputBuilder,
    ActionRowBuilder,
    TextInputStyle,
    ButtonInteraction,
    CommandInteraction,
    ModalSubmitInteraction,
    StringSelectMenuBuilder,
    StringSelectMenuInteraction
} from "discord.js";
import { RegisterButtonHandler, RegisterModalHandler, RegisterSelectMenuHandler } from "../../../data/Registry";
import { Events } from "../../../data/Events";
import { UpdateUserFoodPreferences, type MealChoice } from "../../../database/gamejam-database";

const pendingMealByUser = new Map<string, MealChoice>();

export async function hb_init() {
    RegisterModalHandler(Events.Modal.FoodPreferences, FoodPreferences.submit);
    RegisterButtonHandler(Events.Button.FoodPreferencesSubmit, (interaction: ButtonInteraction) => FoodPreferences.show(interaction));
    RegisterSelectMenuHandler(Events.SelectMenu.FoodMeals, FoodPreferences.handleMealsSelect);
    RegisterSelectMenuHandler(Events.SelectMenu.FoodDietaryConfirm, FoodPreferences.handleDietaryConfirm);
}

export module FoodPreferences {
    export async function show(interaction: ButtonInteraction | CommandInteraction) {
        const mealsMenu = new StringSelectMenuBuilder()
            .setCustomId(Events.SelectMenu.FoodMeals)
            .setPlaceholder("Select meal attendance")
            .setMinValues(1)
            .setMaxValues(1)
            .addOptions(
                { label: "Lunch", value: "lunch" },
                { label: "Dinner", value: "dinner" },
                { label: "Both", value: "both" }
            );

        const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(mealsMenu);

        await interaction.reply({
            content: "Which meals will you be attending?",
            components: [row],
            ephemeral: true
        });
    }

    export async function handleMealsSelect(interaction: StringSelectMenuInteraction) {
        const guildId = interaction.guildId;
        if (!guildId) {
            await interaction.update({ content: "This can only be used inside a server.", components: [] });
            return;
        }

        const meals = interaction.values[0] as MealChoice;
        pendingMealByUser.set(interaction.user.id, meals);

        const dietaryMenu = new StringSelectMenuBuilder()
            .setCustomId(Events.SelectMenu.FoodDietaryConfirm)
            .setPlaceholder("Do you have dietary restrictions?")
            .setMinValues(1)
            .setMaxValues(1)
            .addOptions(
                { label: "No dietary restrictions", value: "no" },
                { label: "Yes, I have dietary restrictions", value: "yes", description: "You will be asked to describe them" }
            );

        const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(dietaryMenu);

        await interaction.update({
            content: `Meal choice: **${meals}**. Do you have any dietary restrictions?`,
            components: [row]
        });
    }

    export async function handleDietaryConfirm(interaction: StringSelectMenuInteraction) {
        const guildId = interaction.guildId;
        if (!guildId) {
            await interaction.update({ content: "This can only be used inside a server.", components: [] });
            return;
        }

        const answer = interaction.values[0];

        if (answer === "yes") {
            const modal = new ModalBuilder()
                .setCustomId(Events.Modal.FoodPreferences)
                .setTitle("Dietary Restrictions");

            const dietaryInput = new TextInputBuilder()
                .setCustomId("food-preferences")
                .setLabel("Dietary restrictions or preferences")
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

            modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(dietaryInput));
            await interaction.showModal(modal);

            // Remove the dropdown from the ephemeral message so it can't be re-triggered
            // after the modal is dismissed without submitting
            await interaction.editReply({ components: [] });
            return;
        }

        // No dietary restrictions — save now
        const meals = pendingMealByUser.get(interaction.user.id);
        pendingMealByUser.delete(interaction.user.id);

        if (!meals) {
            await interaction.update({ content: "Something went wrong. Please try again.", components: [] });
            return;
        }

        try {
            await UpdateUserFoodPreferences(guildId, interaction.user.id, "", meals);
        } catch (error: any) {
            await interaction.update({
                content: error?.message ?? "An error occurred while saving your food preferences.",
                components: []
            });
            return;
        }

        await interaction.update({
            content: `Saved. Meal choice: ${meals}`,
            components: []
        });
    }

    export async function submit(interaction: ModalSubmitInteraction) {
        const guildId = interaction.guildId;
        if (!guildId) {
            await interaction.reply({ content: "This can only be used inside a server.", ephemeral: true });
            return;
        }

        const dietaryRestrictions = interaction.fields.getTextInputValue("food-preferences") ?? "";
        const meals = pendingMealByUser.get(interaction.user.id);
        pendingMealByUser.delete(interaction.user.id);

        if (!meals) {
            await interaction.reply({ content: "Something went wrong. Please try again.", ephemeral: true });
            return;
        }

        try {
            await UpdateUserFoodPreferences(guildId, interaction.user.id, dietaryRestrictions, meals);
        } catch (error: any) {
            await interaction.reply({
                content: error?.message ?? "An error occurred while saving your food preferences.",
                ephemeral: true
            });
            return;
        }

        await interaction.reply({
            content: `Saved. Meal choice: ${meals}`,
            ephemeral: true
        });
    }
}