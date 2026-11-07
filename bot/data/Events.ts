export module Events {
    export enum Button {
        VerifyStudent = 'btn-verify-student',
        VerifyGuest = 'btn-verify-guest',
        FoodPreferencesSubmit = 'btn-food-preferences-submit',
        // VerifyGithub = 'btn-github',
        // YesGithub = 'btn-yes-github',
        // NoGithub = 'btn-no-github',
    };
    
    export enum Modal {
        VerifyStudentModal = 'modal-verify-student',
        VerifyGuestModal = 'modal-verify-guest',
        FoodPreferences = 'modal-food-preferences',
        // VerifyGithubAccount = 'modal-github',
    };

    export enum SelectMenu {
        FoodPreferences = 'select-food-preferences',
        FoodMeals = 'food-meals',
        FoodDietaryConfirm = 'food-dietary-confirm',
    }
    
}