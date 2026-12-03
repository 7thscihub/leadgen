import { Permission, Query, Role } from "react-native-appwrite";
import { Lead, LeadStatus, Residency } from "@/types/lead";
import { getAccount, getLeadTableConfig, getTablesDB } from "./client";

const pageSize = 100;
const leadStatuses: LeadStatus[] = ["pending", "sold", "reversed", "abandoned"];

function getOptionalString(value: unknown) {
    return typeof value === "string" && value.length > 0 ? value : undefined;
}

function getResidency(value: unknown): Residency | undefined {
    return value === "estate" || value === "apartment" || value === "ownCompound"
        ? value
        : undefined;
}

function toLocalLead(row: Record<string, unknown>, userId: string): Lead {
    if (row.userId !== userId || typeof row.$id !== "string") {
        throw new Error("The cloud lead does not belong to the signed-in user.");
    }

    const phoneNumber =
        getOptionalString(row.phoneNumber) ?? getOptionalString(row.PhoneNumber);
    const dateToCall = getOptionalString(row.dateToCall);
    if (!phoneNumber || !dateToCall) {
        throw new Error(`Cloud lead ${row.$id} is missing phoneNumber or dateToCall.`);
    }

    const status = leadStatuses.find((value) => value === row.status) ?? "pending";
    const createdAt =
        getOptionalString(row.createdAt) ??
        getOptionalString(row.$createdAt) ??
        new Date().toISOString();
    const updatedAt =
        getOptionalString(row.updatedAt) ??
        getOptionalString(row.$updatedAt) ??
        createdAt;

    return {
        id: row.$id,
        phoneNumber,
        dateToCall,
        status,
        name: getOptionalString(row.name) ?? getOptionalString(row.fullName),
        idNumber: getOptionalString(row.idNumber),
        package: getOptionalString(row.package),
        location: getOptionalString(row.location),
        residence: getResidency(row.residence),
        estateName: getOptionalString(row.estateName),
        apartmentName: getOptionalString(row.apartmentName),
        submissionId: getOptionalString(row.submissionId),
        createdAt,
        updatedAt,
    };
}

export async function syncLeadsToAppwrite(leads: Lead[]): Promise<number> {
    if (leads.length === 0) return 0;

    const [{ $id: userId }, tablesDB, { databaseId, tableId }] = await Promise.all([
        getAccount().get(),
        Promise.resolve(getTablesDB()),
        Promise.resolve(getLeadTableConfig())
    ]);

    const permissions = [
        Permission.read(Role.user(userId)),
        Permission.update(Role.user(userId)),
        Permission.delete(Role.user(userId))
    ];

    for (const lead of leads) {
        await tablesDB.upsertRow({
            databaseId,
            tableId,
            rowId: lead.id,
            data: {
                ownerId: userId,
                userId,
                fullName: lead.name ?? "",
                PhoneNumber: lead.phoneNumber,
                idNumber: lead.idNumber ?? "",
                dateToCall: lead.dateToCall,
                TimeToCall: [],
                package: lead.package ?? "",
                location: lead.location ?? "",
                residence: lead.residence ?? "",
                apartmentName: lead.apartmentName ?? "",
                estateName: lead.estateName ?? "",
                status: lead.status,
                createdAt: lead.createdAt,
                updatedAt: lead.updatedAt
            },
            permissions
        });
    }

    return leads.length;
}

export async function getLeadFromAppwrite(leadId: string): Promise<Lead> {
    const [{ $id: userId }, tablesDB, { databaseId, tableId }] = await Promise.all([
        getAccount().get(),
        Promise.resolve(getTablesDB()),
        Promise.resolve(getLeadTableConfig()),
    ]);
    const row = await tablesDB.getRow({ databaseId, tableId, rowId: leadId });
    return toLocalLead(row, userId);
}

export async function getLeadsFromAppwrite(): Promise<Lead[]> {
    const [{ $id: userId }, tablesDB, { databaseId, tableId }] = await Promise.all([
        getAccount().get(),
        Promise.resolve(getTablesDB()),
        Promise.resolve(getLeadTableConfig()),
    ]);
    const leads: Lead[] = [];

    for (let offset = 0; ; offset += pageSize) {
        const page = await tablesDB.listRows({
            databaseId,
            tableId,
            queries: [
                Query.equal("userId", [userId]),
                Query.limit(pageSize),
                Query.offset(offset),
            ],
        });
        leads.push(...page.rows.map((row) => toLocalLead(row, userId)));
        if (page.rows.length < pageSize) break;
    }

    return leads;
}
