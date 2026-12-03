import { Client, Functions, ExecutionMethod } from "appwrite";
import { addResidence, type LeadData } from "../types/leads";


function getRequiredEnv(key: string): string {
    const value = import.meta.env[key];
    if (!value || typeof value !== "string") {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}


const client = new Client()
    .setEndpoint(getRequiredEnv("VITE_APPWRITE_ENDPOINT"))
    .setProject(getRequiredEnv("VITE_APPWRITE_PROJECT_ID"))


const functions = new Functions(client);


interface FunctionResponse {
    success: boolean;
    leadId?: string;
    message?: string;
}


export async function submitLead(data: LeadData): Promise<string> {
    const leadData = addResidence(data)
    const execution = await functions.createExecution(
        getRequiredEnv("VITE_LEAD_FORM_FUNCTION_ID"),
        JSON.stringify({ leadData }),
        false,
        undefined,
        ExecutionMethod.POST,
    );

    if (!execution.responseBody) {
        throw new Error("No response received from server.");
    }

    let parsed: FunctionResponse;
    try {
        parsed = JSON.parse(execution.responseBody);
    } catch {
        throw new Error("Invalid response format from server.");
    }

    if (execution.responseStatusCode !== 201 || !parsed.success || !parsed.leadId) {
        throw new Error(parsed.message || "Failed to submit lead.");
    }

    return parsed.leadId;
}


