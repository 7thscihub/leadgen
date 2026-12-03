import { Client } from "node-appwrite";


function requiredEnv(name: string) {
    const value = process.env[name]?.trim();
    if (!value) throw new Error(`Missing required function variable: ${name}`);
    return value;
}


export function getClient() {
    return new Client()
        .setEndpoint(requiredEnv("APPWRITE_FUNCTION_API_ENDPOINT"))
        .setProject(requiredEnv("APPWRITE_FUNCTION_PROJECT_ID"))
        .setKey(requiredEnv("APPWRITE_API_KEY"));
}

export function getAuthenticatedClient(jwt: string) {
    return new Client()
        .setEndpoint(requiredEnv("APPWRITE_FUNCTION_API_ENDPOINT"))
        .setProject(requiredEnv("APPWRITE_FUNCTION_PROJECT_ID"))
        .setJWT(jwt);
}


export function getPushDevicesTableId() {
    return requiredEnv("PUSH_DEVICES_TABLE_ID");
}


export const leadsTableId = requiredEnv("LEADS_TABLE_ID");


export const agentsTableId = requiredEnv("AGENTS_TABLE_ID");


export const leadsDatabaseId = requiredEnv("LEADS_DATABASE_ID");





