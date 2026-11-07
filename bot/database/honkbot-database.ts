// import PocketBase from "pocketbase";
// import type {VerifiedUser } from "../models/VerifiedUser";

// let _pb: PocketBase | null = null;

// const getPb = async (): Promise<PocketBase> => {
//     if (!_pb) {
//         if (!process.env.HONKBOT_POCKETBASE_HOST) {
//             throw new Error("HONKBOT_POCKETBASE_HOST is not set");
//         }

//         if (!process.env.HONKBOT_POCKETBASE_EMAIL) {
//             throw new Error("HB_POCKETBASE_EMAIL is not set");
//         }

//         if (!process.env.HONKBOT_POCKETBASE_PASSWORD) {
//             throw new Error("HB_POCKETBASE_PASSWORD is not set");
//         }

//         _pb = new PocketBase(process.env.HONKBOT_POCKETBASE_HOST);
//         await _pb.admins.authWithPassword(process.env.HONKBOT_POCKETBASE_EMAIL, process.env.HONKBOT_POCKETBASE_PASSWORD);
//         await _pb.autoCancellation(false);
//     }

//     return _pb;
// };

// export async function GetVerifiedUser(guild_id: string, user_id: string): Promise<VerifiedUser | null> {
//     const pb = await getPb();
//     try {
//         const verifiedUser: VerifiedUser | null = await pb
//             .collection("verified_users")
//             .getFirstListItem(pb.filter(`user_id = "${user_id}" && guild_id = "${guild_id}"`));
        
//         return verifiedUser ?? null;
//     } catch (error) {
//         console.error("Error fetching verified user:", error);
//         return null;
//     }
// }