import { ID, Permission, Query, Role, TablesDB } from "node-appwrite";
import { getClient, leadsDatabaseId, leadsTableId, agentsTableId } from "../client/client.ts";
import type { Lead } from "../types/types.ts";


function getTablesDB() {
    return new TablesDB(getClient());
}


function getCleanedLead(leadData: Lead): Lead {
    return Object.fromEntries(
        Object.entries(leadData).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value,
        ]),
    ) as Lead;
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


async function getAgentId(leadData: Lead) {
    const userId = leadData.userId?.trim() || getDefaultUserId();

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


export async function addLead(leadData: Lead) {
    const cleanedLead = getCleanedLead(leadData);
    const agentId = await getAgentId(cleanedLead);
    const newLead = await getTablesDB().createRow({
        databaseId: leadsDatabaseId,
        tableId: leadsTableId,
        rowId: ID.unique(),
        data: { ...cleanedLead, agent: agentId },
        permissions: [
            Permission.read(Role.user(agentId)),
            Permission.update(Role.user(agentId)),
        ],
    });
    return { newLead, agentId };
}



