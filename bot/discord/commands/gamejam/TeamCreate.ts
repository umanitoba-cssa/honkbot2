import {
	SlashCommandBuilder,
	CommandInteraction,
	PermissionFlagsBits,
	GuildMember,
	EmbedBuilder,
	roleMention,
	Role,
	Guild,
	ChannelType,
} from "discord.js";
import { RegisterCommand } from "../../../data/Registry";
import { CreateTeamEntry, GetTeamID, CheckTeamUser } from "../../../database/gamejam-database";

export async function hb_init() {
	RegisterCommand(command, execute);
}

export const command = new SlashCommandBuilder()
	.setName("team_create")
	.setDescription("Create a team with up to 5 additional members")
	.addStringOption((option) => option.setName("team_name").setDescription("Team Name").setRequired(true))
	.addUserOption((option) => option.setName("team_member_1").setDescription("Team Member 1").setRequired(false))
	.addUserOption((option) => option.setName("team_member_2").setDescription("Team Member 2").setRequired(false))
	.addUserOption((option) => option.setName("team_member_3").setDescription("Team Member 3").setRequired(false))
	.addUserOption((option) => option.setName("team_member_4").setDescription("Team Member 4").setRequired(false))
// .addUserOption((option) => option.setName("team_member_5").setDescription("Team Member 5").setRequired(false))

export async function execute(interaction: CommandInteraction) {
	const member = interaction.member as GuildMember;

	if (!member) {
		await interaction.reply({ content: "This command must be run in a server", ephemeral: true });
		return;
	}

	const team_name = interaction.options.get("team_name")!.value as string;
	if (!team_name) {
		await interaction.reply({ content: "Please provide a team name", ephemeral: true });
	}

	let team_id: string = await GetTeamID();

	if (!team_id) {
		team_id = "Z0"
	}

	const team_member_1 = interaction.options.get("team_member_1")?.member as GuildMember || null;
	const team_member_2 = interaction.options.get("team_member_2")?.member as GuildMember || null;
	const team_member_3 = interaction.options.get("team_member_3")?.member as GuildMember || null;
	const team_member_4 = interaction.options.get("team_member_4")?.member as GuildMember || null;
	// const team_member_5 = interaction.options.get("team_member_5")?.member as GuildMember || null;

	const already_in_team = async () => {
		if (member && await CheckTeamUser(member.id)) return true;
		if (team_member_1 !== null && await CheckTeamUser(team_member_1.id)) return true;
		if (team_member_2 !== null && await CheckTeamUser(team_member_2.id)) return true;
		if (team_member_3 !== null && await CheckTeamUser(team_member_3.id)) return true;
		if (team_member_4 !== null && await CheckTeamUser(team_member_4.id)) return true;
		// if (team_member_5 !== null && await CheckTeamUser(team_member_5.id)) return true;
		return false;
	}

	if (await already_in_team()) {
		await interaction.reply({ content: "One or more of the specified team members are already in a team", ephemeral: true });
		return;
	}

	CreateTeamEntry(team_name, team_id, member.id, team_member_1?.id || "", team_member_2?.id || "", team_member_3?.id || "", team_member_4?.id || "");

	let string_team_name: string = team_name + "";
	let role_name: string = `${string_team_name} - ${team_id}`;
	const role = await member.guild.roles.create({
		name: role_name,
	})

	if (role) {
		member.roles.add(role);
	} else {
		await interaction.reply({ content: "Role not found", ephemeral: true });
	}

	if (team_member_1) {
		team_member_1.roles.add(role!);
	}
	if (team_member_2) {
		team_member_2.roles.add(role!);
	}
	if (team_member_3) {
		team_member_3.roles.add(role!);
	}
	if (team_member_4) {
		team_member_4.roles.add(role!);
	}
	// if (team_member_5) {
	//     team_member_5.roles.add(role!);
	// } 

	member.guild.channels.create({
		name: role_name,
		type: ChannelType.GuildText,
		parent: process.env.DISCORD_CATEGORY_FOR_TEAM_CHANNELS,
		permissionOverwrites: [
			{
				id: role!.id,
				allow: [PermissionFlagsBits.ViewChannel],
			},
			{
				id: member.guild.roles.everyone.id,
				deny: [PermissionFlagsBits.ViewChannel],
			}
		]
	})

	await interaction.reply({ content: "Team created successfully", ephemeral: true });
}
