import { Client, EmbedBuilder } from "discord.js";
import type { PendingVerification, VerifiedUser } from "../../models/VerifiedUser";

export default async function ReVerificationLogEmbed(client: Client, verified_user: VerifiedUser) {
    const guild = client.guilds.cache.get(verified_user.guild_id);

    if (!guild) {
        return;
    }

    const member = guild.members.cache.get(verified_user.user_id);

    if (!member) {
        return;
    }

    const embed = new EmbedBuilder()
        .setColor("#ff8c00")
        .setTitle("User Reverified")
        .addFields(
            { name: "Name", value: verified_user.name, inline: true },
            { name: "Handle", value: `<@${member.id}>`, inline: true },
            { name: "Type", value: verified_user.type, inline: true },
            { name: "School", value: verified_user.school_name, inline: true }
        )
        .addFields({ name: "Email", value: verified_user.email, inline: true });
    return embed;
}