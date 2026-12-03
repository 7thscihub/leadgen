import { Client, Query, TablesDB } from "node-appwrite";

type FunctionRequest = {
    headers: Record<string, string | undefined>;
    bodyJson: unknown;
};

type FunctionResponse = {
    json: (body: unknown, statusCode?: number) => unknown;
};

type FunctionContext = {
    req: FunctionRequest;
    res: FunctionResponse;
    log: (message: string) => void;
    error: (message: string) => void;
};

type LeadRow = {
    $id: string;
    userId: string;
    name?: string;
    phoneNumber?: string;
};

type ExpoTicket = {
    status?: unknown;
    message?: unknown;
    details?: { error?: unknown };
};


const appwriteEndpoint = requiredEnv("APPWRITE_FUNCTION_API_ENDPOINT");
const appwriteProjectId = requiredEnv("APPWRITE_FUNCTION_PROJECT_ID");
const appwriteApiKey = requiredEnv("APPWRITE_API_KEY");
const leadsDatabaseId = requiredEnv("LEADS_DATABASE_ID");
const leadsTableId = requiredEnv("LEADS_TABLE_ID");
const pushDevicesTableId = requiredEnv("PUSH_DEVICES_TABLE_ID");

function requiredEnv(name: string) {
    const value = process.env[name]?.trim();
    if (!value) {
        throw new Error(`Missing required function variable: ${name}`);
    }
    return value;
}

function getTablesDB() {
    const client = new Client()
        .setEndpoint(appwriteEndpoint)
        .setProject(appwriteProjectId)
        .setKey(appwriteApiKey);
    return new TablesDB(client);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getLeadRow(value: unknown): LeadRow {
    if (
        !isRecord(value) ||
        typeof value.$id !== "string" ||
        typeof value.userId !== "string" ||
        !value.userId.trim()
    ) {
        throw new Error("Lead event payload must contain $id and userId.");
    }
    return value as LeadRow;
}

async function getExpoPushTokens(userId: string) {
    const result = await getTablesDB().listRows({
        databaseId: leadsDatabaseId,
        tableId: pushDevicesTableId,
        queries: [Query.equal("userId", [userId]), Query.limit(100)],
    });

    return [...new Set(
        result.rows
            .map((row) => row.pushToken)
            .filter(
                (token): token is string =>
                    typeof token === "string" &&
                    /^(Expo|Exponent)PushToken\[[^\]]+\]$/.test(token),
            ),
    )];
}

async function sendExpoPushes(lead: LeadRow, tokens: string[], error: (message: string) => void) {
    let sent = 0;
    let failed = 0;

    for (let index = 0; index < tokens.length; index += 100) {
        const batch = tokens.slice(index, index + 100);
        const response = await fetch("https://exp.host/--/api/v2/push/send", {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(
                batch.map((token) => ({
                    to: token,
                    sound: "default",
                    title: "New lead received",
                    body: "A new lead is ready to review.",
                    data: { type: "new_lead", leadId: lead.$id },
                })),
            ),
        });

        if (!response.ok) {
            throw new Error(`Expo Push API returned HTTP ${response.status}.`);
        }

        const result: unknown = await response.json();
        if (!isRecord(result) || !Array.isArray(result.data)) {
            throw new Error("Expo Push API returned an invalid response.");
        }

        for (const ticket of result.data as ExpoTicket[]) {
            if (ticket.status === "ok") {
                sent += 1;
            } else {
                failed += 1;
                const reason =
                    typeof ticket.details?.error === "string"
                        ? ticket.details.error
                        : typeof ticket.message === "string"
                          ? ticket.message
                          : "Unknown Expo push error";
                error(`Expo rejected a lead notification: ${reason}`);
            }
        }
    }

    return { sent, failed };
}

export default async ({ req, res, log, error }: FunctionContext) => {
    try {
        if (req.headers["x-appwrite-trigger"] !== "event") {
            return res.json({ success: false, message: "Event trigger required." }, 400);
        }

        const lead = getLeadRow(req.bodyJson);
        const expectedEvent =
            `tablesdb.${leadsDatabaseId}.tables.${leadsTableId}.rows.${lead.$id}.create`;
        if (req.headers["x-appwrite-event"] !== expectedEvent) {
            log("Ignoring a row-create event outside the configured leads table.");
            return res.json({ success: true, ignored: true });
        }

        const tokens = await getExpoPushTokens(lead.userId);
        if (tokens.length === 0) {
            log("No valid Expo push tokens are registered for the lead recipient.");
            return res.json({ success: true, sent: 0 });
        }

        const result = await sendExpoPushes(lead, tokens, error);
        log(`Lead notification delivery finished: ${result.sent} sent, ${result.failed} failed.`);
        return res.json({ success: true, ...result });
    } catch (caught) {
        error(caught instanceof Error ? caught.stack ?? caught.message : String(caught));
        return res.json({ success: false, message: "Lead notification failed." }, 500);
    }
};
