import {
	SlashCommandBuilder,
	CommandInteraction,
	GuildMember,
} from "discord.js";
import { RegisterCommand } from "../../../data/Registry";
import { GetTeam, GetVerifiedUser, UpdateTeamEntry, CheckTeamUser } from "../../../database/gamejam-database";
import type { Team } from "../../../models/Team";
import type { VerifiedUser } from "../../../models/VerifiedUser";

export async function hb_init() {
	RegisterCommand(command, execute);
}

export const command = new SlashCommandBuilder()
	.setName("add_team_user")
	.setDescription("add a user to your team")
	.addUserOption((option) => option.setName("user").setDescription("User").setRequired(true))

export async function execute(interaction: CommandInteraction) {
	const member = interaction.member as GuildMember;

	if (!member) {
		await interaction.reply({ content: "This command must be run in a server", ephemeral: true });
		return;
	}

	const team: Team | null = await GetTeam(member.guild.id, member.id);
	console.log(`execute: Retrieved team for member ${member.id}:`, team);

	const user = interaction.options.get("user")?.member as GuildMember || null;

	if (user == null) {
		return await interaction.reply({ content: "Please provide a user", ephemeral: true });
	}

	const verified_user: VerifiedUser | null = await GetVerifiedUser(member.guild.id, user.id)

	if (verified_user == null) {
		return await interaction.reply({ content: "User has not been verified", ephemeral: true });
	}


	if (team == null) {
		await interaction.reply({ content: "Unable to find team or you are not the primary team member (the user who created the team)", ephemeral: true });
		return;
	}

	if (team.team_member_1 == user.id || team.team_member_2 == user.id || team.team_member_3 == user.id || team.team_member_4 == user.id || team.team_member_5 == user.id) {
		await interaction.reply({ content: "User is already a member of this team", ephemeral: true });
		return;
	}
	if (await CheckTeamUser(user.id)) {
		await interaction.reply({ content: "User is already a member of another team", ephemeral: true });
		return;
	}

	if (team.team_member_2 == "") {
		team.team_member_2 = user.id;
	} else if (team.team_member_3 == "") {
		team.team_member_3 = user.id;
	} else if (team.team_member_4 == "") {
		team.team_member_4 = user.id;
	} else if (team.team_member_5 == "") {
		team.team_member_5 = user.id;
	} else {
		await interaction.reply({ content: "Team is full", ephemeral: true });
		return;
	}

	await UpdateTeamEntry(team);

	let role = member.guild.roles.cache.find(r => r.name === `${team.team_name} - ${team.team_id}`);

	if (!role) {
		await interaction.reply({ content: "Role not found", ephemeral: true });
		return;
	}

	user.roles.add(role!);

	await interaction.reply({ content: `Added <@${user.id}> to team`, ephemeral: true });

}
