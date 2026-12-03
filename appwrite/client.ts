import { Account, Client, TablesDB } from "react-native-appwrite";
import { Platform } from "react-native";


const client = new Client();

function getClient() {
    const endpoint = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
    const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

    if (!endpoint || !projectId || projectId === "your-appwrite-project-id") {
        throw new Error("Set EXPO_PUBLIC_APPWRITE_ENDPOINT and EXPO_PUBLIC_APPWRITE_PROJECT_ID.");
    }

    const platform =
        Platform.OS === "web" && typeof window !== "undefined"
            ? window.location.hostname
            : "com.leadgen.app";

    client.setEndpoint(endpoint).setProject(projectId).setPlatform(platform);
    return client;
}

export function getAccount() {
    return new Account(getClient());
}

export function getTablesDB() {
    return new TablesDB(getClient());
}

export function getLeadTableConfig() {
    const databaseId =
        process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ??
        process.env.EXPO_PUBLIC_APPWRITE_LEADS_DATABASE_ID;
    const tableId =
        process.env.EXPO_PUBLIC_APPWRITE_LEADS_TABLE_ID ??
        process.env.EXPO_PUBLIC_APPWRITE_LEADS_TABLEID;

    if (
        !databaseId ||
        !tableId ||
        databaseId === "your-appwrite-database-id" ||
        tableId === "your-appwrite-leads-table-id" ||
        databaseId === "your-appwrite-leads-database-id" ||
        tableId === "your-appwrite-leads-tableid"
    ) {
        throw new Error(
            "Set EXPO_PUBLIC_APPWRITE_DATABASE_ID and EXPO_PUBLIC_APPWRITE_LEADS_TABLE_ID."
        );
    }

    return { databaseId, tableId };
}

