import { Account, ID, Permission, Query, Role, TablesDB } from "node-appwrite";
import {
    getAuthenticatedClient,
    getClient,
    getPushDevicesTableId,
    leadsDatabaseId,
    leadsTableId,
    agentsTableId,
} from "../client/client.ts";
import type { Lead } from "../types/types.ts";


function getTablesDB() {
    return new TablesDB(getClient());
}

type LeadsDbFields = Pick<Lead,
    | "name"
    | "phoneNumber"
    | "idNumber"
    | "dateToCall"
    | "package"
    | "location"
    | "residence"
    | "apartmentName"
    | "estateName"
    | "userId"
    >;


function getCleanedLead(leadData: LeadsDbFields): LeadsDbFields {
    return Object.fromEntries(
        Object.entries(leadData).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value,
        ]),
    ) as LeadsDbFields;
}


function getDefaultUserId() {
  const userId = process.env.DEFAULT_USER_ID?.trim();
  if (!userId) {
    throw new Error(
      "Set DEFAULT_USER_ID when the submitted lead has no valid userId.",
    );
  }
  return userId;
}


async function getAgentId(userId: string) {
    const agents = await getTablesDB().listRows({
        databaseId: leadsDatabaseId,
        tableId: agentsTableId,
        queries: [Query.equal("userId", [userId])],
    });
    const agent = agents.rows[0];
    if (!agent) {
        throw new Error(`No agent found for user ${userId}.`);
    }
    return agent.$id;
}


export async function addLead(leadData: LeadsDbFields) {
    const cleanedLead = getCleanedLead(leadData);
    const userId = cleanedLead.userId?.trim() || getDefaultUserId();
    const agentId = await getAgentId(userId);
    const leadFields = { ...cleanedLead };
    delete leadFields.userId;
    const newLead = await getTablesDB().createRow({
        databaseId: leadsDatabaseId,
        tableId: leadsTableId,
        rowId: ID.unique(),
        data: { ...leadFields, userId, agent: agentId },
        permissions: [
            Permission.read(Role.user(userId)),
            Permission.update(Role.user(userId)),
        ],
    });
    return { newLead, agentId };
}

export async function registerPushDevice(
    jwt: string,
    deviceId: string,
    pushToken: string,
) {
    const user = await new Account(getAuthenticatedClient(jwt)).get();
    const tableId = getPushDevicesTableId();
    const tablesDB = getTablesDB();
    const existing = await tablesDB.listRows({
        databaseId: leadsDatabaseId,
        tableId,
        queries: [
            Query.equal("userId", [user.$id]),
            Query.equal("deviceId", [deviceId]),
            Query.limit(1),
        ],
    });
    const data = { userId: user.$id, deviceId, pushToken };
    const permissions = [
        Permission.read(Role.user(user.$id)),
        Permission.update(Role.user(user.$id)),
        Permission.delete(Role.user(user.$id)),
    ];

    if (existing.rows[0]) {
        await tablesDB.updateRow({
            databaseId: leadsDatabaseId,
            tableId,
            rowId: existing.rows[0].$id,
            data,
            permissions,
        });
        return false;
    }

    await tablesDB.createRow({
        databaseId: leadsDatabaseId,
        tableId,
        rowId: ID.unique(),
        data,
        permissions,
    });
    return true;
}


