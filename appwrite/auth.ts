import { AppwriteException, ID, Models } from "react-native-appwrite";
import { getAccount } from "./client";

export type AuthUser = Models.User<Models.DefaultPreferences>;

export async function createAccount(name: string, email: string, password: string): Promise<AuthUser> {
    const account = getAccount();
    await account.create(ID.unique(), email, password, name);
    await account.createEmailPasswordSession(email, password);
    return account.get();
}

export async function login(email: string, password: string): Promise<AuthUser> {
    const account = getAccount();
    await account.createEmailPasswordSession(email, password);
    return account.get();
}

export async function logout(): Promise<void> {
    await getAccount().deleteSession("current");
}

export async function sendPasswordResetOtp(email: string): Promise<string> {
    const token = await getAccount().createRecoveryOTP(email);
    return token.userId;
}

export async function resetPasswordWithOtp(
    userId: string,
    otp: string,
    newPassword: string
): Promise<void> {
    await getAccount().updateRecoveryOTP(userId, otp, newPassword);
}

export function isUnauthenticated(error: unknown): boolean {
    return error instanceof AppwriteException && error.code === 401;
}

export function authErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
