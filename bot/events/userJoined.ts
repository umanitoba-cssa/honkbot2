// import { Client, Message, EmbedBuilder, ChannelType, Events, GuildMember, User, Role } from "discord.js";
// import { AddModMail, GetGuildSettings, VerifyUserDB } from "../database/gamejam-database";
// // import { GetVerifiedUser } from "../database/honkbot-database";
// import { LogReVerification } from "../services/logs";

// export const name: Events = Events.GuildMemberAdd;

// export const execute = async (member: GuildMember) => {
//     try {
//         const verifiedUser = await GetVerifiedUser(member.guild.id, member.id) || null;
//         const guildSettings = await GetGuildSettings(member.guild.id);

//         if (!guildSettings) {
//             console.error(`Guild settings not found for guild ID: ${member.guild.id}`);
//             return;
//         }

//         const guild = member.guild;
//         const verifiedRole = guildSettings.verified_role_id;

//         if (verifiedUser) {
//             if (verifiedRole) {
//                 await member.roles.add([verifiedRole]);
//             }

//             if (member.roles.cache.has(guildSettings.preverified_role_id)) {
//                 await member.roles.remove([guildSettings.preverified_role_id]);
//             }

//             verifiedUser.school_name = "University of Manitoba";

//             const pendingVerification = {
//                 ...verifiedUser,
//                 expires: new Date() // or set the appropriate expiration date
//             };
//             VerifyUserDB(pendingVerification);

//             LogReVerification(guild, verifiedUser);
//         }
//     } catch (error) {
//         console.error(`Error in GuildMemberAdd event: ${error}`);
//     }
// };