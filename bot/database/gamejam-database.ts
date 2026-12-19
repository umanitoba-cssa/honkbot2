import PocketBase from "pocketbase";
import type GuildSettings from "../models/GuildSettings";
import type { PendingVerification, VerifiedStudent, VerifiedUser } from "../models/VerifiedUser";
import type { Warning } from "../models/Warning";
import type { Ban } from "../models/Ban";
import type { Kick } from "../models/Kick";
import type { Timeout } from "../models/Timeout";
import type { Modnote } from "../models/Modnote";
import type { ModMail } from "../models/ModMail";
import type { Team } from "../models/Team"

let _pb: PocketBase | null = null;

const getPb = async (): Promise<PocketBase> => {
	if (!_pb) {
		if (!process.env.POCKETBASE_HOST) {
			throw new Error("POCKETBASE_HOST is not set");
		}

		if (!process.env.POCKETBASE_EMAIL) {
			throw new Error("POCKETBASE_EMAIL is not set");
		}

		if (!process.env.POCKETBASE_PASSWORD) {
			throw new Error("POCKETBASE_PASSWORD is not set");
		}

		console.log("Connecting to PocketBase with host:", process.env.POCKETBASE_HOST);
		console.log("Using email:", process.env.POCKETBASE_EMAIL);

		_pb = new PocketBase(process.env.POCKETBASE_HOST);
		_pb.autoCancellation(false);
		await _pb.collection("_superusers").authWithPassword(
			process.env.POCKETBASE_EMAIL,
			process.env.POCKETBASE_PASSWORD
		);
	}

	return _pb;
};

export async function GetGuildSettings(guild_id: string): Promise<GuildSettings | null> {
	const pb = await getPb();
	const guild_settings: GuildSettings | null = await pb
		.collection("guild_settings")
		.getFirstListItem(pb.filter(`guild_id = "${guild_id}"`));

	return guild_settings ?? null;
}

export async function GetTeamIDs(): Promise<string[]> {
	const pb = await getPb();
	const teams = await pb
		.collection("teams")
		.getFullList<{ team_id?: string | null }>({ fields: "team_id", sort: "-team_id" });

	return teams
		.map((team) => team.team_id)
		.filter((team_id): team_id is string => typeof team_id === "string" && team_id.length > 0);
}


export async function CreatePendingStudentVerification(
	guild_id: string,
	user_id: string,
	name: string,
	email: string,
	school_name: string,
): Promise<PendingVerification> {
	const pb = await getPb();
	const pendingVerification: PendingVerification = {
		id: "",
		type: "student",
		guild_id,
		user_id,
		name,
		email,
		school_name,
		expires: new Date(Date.now() + 1000 * 60 * 60) // 1 hour
	};

	const record: PendingVerification = await pb
		.collection("pending_verifications")
		.create(pendingVerification);

	return record;
}

export async function CreateTeamEntry(
	team_name: string,
	team_id: string,
	team_member_1: string,
	team_member_2: string = "",
	team_member_3: string = "",
	team_member_4: string = "",
	team_member_5: string = "",
	// team_member_6: string,
): Promise<void> {
	const pb = await getPb();
	const data = {
		team_name,
		team_id,
		team_member_1,
		team_member_2,
		team_member_3,
		team_member_4,
		team_member_5,
		// team_member_6
	}
	await pb.collection("teams").create(data);
}

export async function UpdateTeamEntry(team: Team): Promise<void> {
	const pb = await getPb();
	const data = {
		team_name: team.team_name,
		team_id: team.team_id,
		team_member_1: team.team_member_1,
		team_member_2: team.team_member_2,
		team_member_3: team.team_member_3,
		team_member_4: team.team_member_4,
		team_member_5: team.team_member_5,
		// team_member_6: team.team_member_6
	};
	await pb.collection("teams").update(team.id, data);
}

export async function GetTeam(guild_id: string, primary_user: string): Promise<Team | null> {
	const pb = await getPb();

	let user1: string;
	let user2: string;
	let user3: string;
	let user4: string;
	let user5: string;
	// let user6: string;


	try {
		const team: Team | null = await pb
			.collection("teams")
			.getFirstListItem(pb.filter(`team_member_1 = "${primary_user}"`));

		return team ?? null;
	} catch (error) {
		console.error("Error fetching verified user:", error);
		return null;
	}
}

export async function GetTeamID(): Promise<string> {
	const teams: string[] = await GetTeamIDs();
	const lastTeamID = teams[0];

	if (!lastTeamID) {
		return "A1";
	}

	const letter = lastTeamID.charAt(0) || "A";
	const number = Number.parseInt(lastTeamID.charAt(1) || "0", 10);

	let newLetter: string;
	let newNumber: string;

	if (number >= 5) {
		newNumber = "1";
		if (letter === "Z") {
			newLetter = "A";
		} else {
			newLetter = String.fromCharCode(letter.charCodeAt(0) + 1);
		}
	} else {
		newNumber = (number + 1).toString();
		newLetter = letter;
	}
	return newLetter + newNumber;
}

export async function CheckTeamUser(user_id: string): Promise<boolean> {
	const pb = await getPb();

	try {
		const records = await pb.collection("teams").getList(1, 1, {
			filter: pb.filter(
				`team_member_1 = {:user_id} || team_member_2 = {:user_id} || team_member_3 = {:user_id} || team_member_4 = {:user_id} || team_member_5 = {:user_id}`,
				{ user_id },
			),
			fields: "id",
		});

		return records.items.length > 0;
	} catch (error) {
		console.error("Error fetching team user:", error);
		return false;
	}
}


export async function GetPendingVerification(id: string): Promise<PendingVerification | null> {
	const pb = await getPb();
	let pendingVerification: PendingVerification | null = null;

	try {
		pendingVerification = await pb
			.collection("pending_verifications")
			.getOne(id);
	} catch (error) {
		console.warn(`Failed to fetch from pending_verifications: ${error}`);
		try {
			pendingVerification = await pb
				.collection("pending_alumni_verifications")
				.getOne(id);
		} catch (alumniError) {
			console.error(`Failed to fetch from pending_alumni_verifications: ${alumniError}`);
		}
	}

	return pendingVerification ?? null;
}

export async function UpdatePendingVerification(pendingVerification: PendingVerification): Promise<void> {
	const pb = await getPb();
	await pb.collection("pending_verifications").update(pendingVerification.id, pendingVerification);
}

export async function PatchPendingVerification(id: string, patch: Partial<PendingVerification>): Promise<void> {
	const pb = await getPb();
	const obj = await pb.collection("pending_verifications").getOne(id);
	if (!obj) {
		throw new Error(`Pending verification not found with id ${id}`);
	}

	const updatedObj = { ...obj, ...patch };

	await pb.collection("pending_verifications").update(id, updatedObj);
}

export async function VerifyUserDB(pending: PendingVerification) {
	const pb = await getPb();
	const verifiedStudent: VerifiedStudent = pending as VerifiedStudent;

	const existingVerifications = await pb
		.collection("verified_users")
		.getFullList({ filter: `user_id = "${pending.user_id}" && guild_id = "${pending.guild_id}"` });

	for (const verification of existingVerifications) {
		await pb.collection("verified_users").delete(verification.id);
	}

	await pb.collection("verified_users").create(verifiedStudent);
	await pb.collection("pending_verifications").delete(pending.id);
}

export async function GetVerifiedUser(guild_id: string, user_id: string): Promise<VerifiedUser | null> {
	const pb = await getPb();
	try {
		const verifiedUser: VerifiedUser | null = await pb
			.collection("verified_users")
			.getFirstListItem(pb.filter(`user_id = "${user_id}" && guild_id = "${guild_id}"`));

		return verifiedUser ?? null;
	} catch (error) {
		console.error("Error fetching verified user:", error);
		return null;
	}
}

export async function AddUserWarning(guild_id: string, target_user_id: string, issuer_user_id: string, reason: string, strike: boolean): Promise<Warning> {
	const pb = await getPb();
	const data = {
		guild_id,
		target_user_id,
		issuer_user_id,
		reason,
		strike
	}
	return await pb.collection("warnings").create(data);
}

export async function GetModnotes(guild_id: string, target_user_id: string): Promise<Modnote[]> {
	const pb = await getPb();
	const modnotes: Modnote[] = await pb
		.collection("mod_notes")
		.getFullList({ filter: `guild_id = "${guild_id}" && target_user_id = "${target_user_id}"` });

	return modnotes;
}

export async function GetModModnotes(guild_id: string, issuer_user_id: string): Promise<Modnote[]> {
	const pb = await getPb();
	const modnotes: Modnote[] = await pb
		.collection("mod_notes")
		.getFullList({ filter: `guild_id = "${guild_id}" && issuer_user_id = "${issuer_user_id}"` });

	return modnotes;
}

export async function GetWarnings(guild_id: string, target_user_id: string): Promise<Warning[]> {
	const pb = await getPb();
	const warnings: Warning[] = await pb
		.collection("warnings")
		.getFullList({ filter: `guild_id = "${guild_id}" && target_user_id = "${target_user_id}"` });

	return warnings;
}

export async function GetModWarnings(guild_id: string, issuer_user_id: string): Promise<Warning[]> {
	const pb = await getPb();
	const warnings: Warning[] = await pb
		.collection("warnings")
		.getFullList({ filter: `guild_id = "${guild_id}" && issuer_user_id = "${issuer_user_id}"` });

	return warnings;
}

export async function GetBans(guild_id: string, target_user_id: string): Promise<Ban[]> {
	const pb = await getPb();
	const bans: Ban[] = await pb
		.collection("bans")
		.getFullList({ filter: `guild_id = "${guild_id}" && target_user_id = "${target_user_id}"` });

	return bans;
}

export async function GetModBans(guild_id: string, issuer_user_id: string): Promise<Ban[]> {
	const pb = await getPb();
	const bans: Ban[] = await pb
		.collection("bans")
		.getFullList({ filter: `guild_id = "${guild_id}" && issuer_user_id = "${issuer_user_id}"` });

	return bans;
}

export async function GetStrikeCount(guild_id: string, target_user_id: string): Promise<number> {
	const pb = await getPb();

	const warnings: Warning[] = await pb
		.collection("warnings")
		.getFullList({ filter: `guild_id = "${guild_id}" && target_user_id = "${target_user_id}" && strike = true` });

	return warnings.length;
}

export async function AddUserBan(guild_id: string, target_user_id: string, issuer_user_id: string, reason: string, automatic: boolean): Promise<Ban> {
	const pb = await getPb();
	const data = {
		guild_id,
		target_user_id,
		issuer_user_id,
		reason,
		automatic
	}
	return await pb.collection("bans").create(data);
}

export async function AddUserKick(guild_id: string, target_user_id: string, issuer_user_id: string, reason: string, automatic: boolean): Promise<Kick> {
	const pb = await getPb();
	const data = {
		guild_id,
		target_user_id,
		issuer_user_id,
		reason,
		automatic
	}
	return await pb.collection("kicks").create(data);
}

export async function AddUserTimeout(guild_id: string, target_user_id: string, issuer_user_id: string, duration: number, reason: string, automatic: boolean): Promise<Timeout> {
	const pb = await getPb();
	const data = {
		guild_id,
		target_user_id,
		issuer_user_id,
		duration,
		reason,
		automatic
	}
	return await pb.collection("timeouts").create(data);
}

export async function AddModnote(guild_id: string, target_user_id: string, issuer_user_id: string, content: string): Promise<Modnote> {
	const pb = await getPb();
	const data = {
		guild_id,
		target_user_id,
		issuer_user_id,
		content
	}
	return await pb.collection("mod_notes").create(data);
}

export async function AddModMail(guild_id: string, target_user_id: string, issuer_user_id: string, content: string, incoming: boolean): Promise<ModMail> {
	const pb = await getPb();
	const data = {
		guild_id,
		target_user_id,
		issuer_user_id,
		content,
		incoming
	}
	return await pb.collection("mod_mail").create(data);
}

export type MealChoice = "lunch" | "dinner" | "both";

export async function UpdateUserFoodPreferences(
	guild_id: string,
	user_id: string,
	food_preferences: string,
	meals: MealChoice
): Promise<void> {
	const pb = await getPb();

	let existing: VerifiedUser | null = null;
	try {
		existing = await pb
			.collection("verified_users")
			.getFirstListItem(pb.filter(`guild_id = {:guild_id} && user_id = {:user_id}`, { guild_id, user_id }));
	} catch (error: any) {
		if (error?.status === 404) {
			throw new Error("You must be verified before setting food preferences.");
		}
		throw error;
	}

	await pb.collection("verified_users").update(existing.id, { food_preferences, meals });
}
