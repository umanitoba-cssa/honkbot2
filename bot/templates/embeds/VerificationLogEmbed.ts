import { Client, EmbedBuilder } from "discord.js";
import type { PendingVerification } from "../../models/VerifiedUser";

export default async function VerificationLogEmbed(client: Client, pending: PendingVerification) {
    const guild = client.guilds.cache.get(pending.guild_id);

    if (!guild) {
        return;
    }

    const member = guild.members.cache.get(pending.user_id);

    if (!member) {
        return;
    }

    const embed = new EmbedBuilder()
        .setColor("#00ff00")
        .setTitle("User Verified")
        .addFields(
            { name: "Name", value: pending.name, inline: true },
            { name: "Handle", value: `<@${member.id}>`, inline: true },
            { name: "Type", value: pending.type, inline: true },
            { name: "School", value: pending.school_name, inline: true }
        )
        .addFields({ name: "Email", value: pending.email, inline: true });
    return embed;
}