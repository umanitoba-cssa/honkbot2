interface VerifiedUserBase {
    id: string
    guild_id: string
    user_id: string
    name: string
    email: string
    school_name: string
    food_preferences?: string
    meals?: "lunch" | "dinner" | "both"
    // github_username: string
}

export interface VerifiedStudent extends VerifiedUserBase {
    type: "student"
}

export interface VerifiedGuest extends VerifiedUserBase {
    type: "student"
}


export type VerifiedUser = VerifiedStudent | VerifiedGuest
export type PendingVerification = VerifiedUser & {
    expires: Date
}