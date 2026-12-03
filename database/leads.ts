import { and, asc, count, desc, eq, like, or, sql } from "drizzle-orm";
import { Lead, LeadStatus } from "@/types/lead";
import { db } from "./db";
import { leads, receivedSubmissions } from "./schema";

type DatabaseLead = typeof leads.$inferSelect;

function fromDatabaseRow(row: DatabaseLead): Lead {
    return {
        id: row.id,
        phoneNumber: row.phoneNumber,
        dateToCall: row.dateToCall,
        status: row.status,
        name: row.name ?? undefined,
        idNumber: row.idNumber ?? undefined,
        location: row.location ?? undefined,
        residence: row.residence ?? undefined,
        package: row.package ?? undefined,
        estateName: row.estateName ?? undefined,
        apartmentName: row.apartmentName ?? undefined,
        submissionId: row.submissionId ?? undefined,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}


function toDatabaseRow(lead: Lead) {
    return {
        id: lead.id,
        phoneNumber: lead.phoneNumber,
        dateToCall: lead.dateToCall,
        status: lead.status,
        name: lead.name ?? null,
        idNumber: lead.idNumber?.trim() || null,
        location: lead.location ?? null,
        residence: lead.residence ?? null,
        package: lead.package ?? null,
        estateName: lead.estateName ?? null,
        apartmentName: lead.apartmentName ?? null,
        submissionId: lead.submissionId?.trim() || null,
        createdAt: lead.createdAt,
        updatedAt: lead.updatedAt,
    };
}

export async function insertLead(lead: Lead) {
    const database = await db();
    await database.insert(leads).values(toDatabaseRow(lead));
}

export async function upsertSynchronizedLead(lead: Lead) {
    const database = await db();
    const values = toDatabaseRow(lead);

    await database
        .insert(leads)
        .values(values)
        .onConflictDoUpdate({
            target: leads.id,
            set: {
                ...values,
                submissionId: sql`coalesce(excluded.submissionId, ${leads.submissionId})`,
            },
        });
}

export async function selectLead(id: string) {
    const database = await db();
    const row = await database.select().from(leads).where(eq(leads.id, id)).get();
    return row ? fromDatabaseRow(row) : null;
}

export async function selectAllLeads() {
    const database = await db();
    const rows = await database.select().from(leads).orderBy(asc(leads.createdAt)).all();
    return rows.map(fromDatabaseRow);
}

export async function selectLeads(status: LeadStatus, query = "") {
    const database = await db();
    const pattern = `%${query.trim()}%`;
    const matches = or(like(leads.name, pattern), like(leads.phoneNumber, pattern));

    if (status !== "pending") {
        const rows = await database
            .select()
            .from(leads)
            .where(and(eq(leads.status, status), matches))
            .orderBy(desc(leads.dateToCall))
            .all();
        return rows.map(fromDatabaseRow);
    }

    const dateOnly = sql`substr(${leads.dateToCall}, 1, 10)`;
    const todayNairobi = sql`date('now', '+3 hours')`;
    const rows = await database
        .select()
        .from(leads)
        .where(and(eq(leads.status, status), matches))
        .orderBy(
            sql`CASE
                WHEN ${dateOnly} < ${todayNairobi} THEN 0
                WHEN ${dateOnly} = ${todayNairobi} THEN 1
                ELSE 2
            END`,
            sql`CASE WHEN ${dateOnly} < ${todayNairobi} THEN ${leads.dateToCall} END ASC`,
            sql`CASE WHEN ${dateOnly} > ${todayNairobi} THEN ${leads.dateToCall} END ASC`,
        )
        .all();
    return rows.map(fromDatabaseRow);
}

export async function selectLeadCounts(
    query = "",
): Promise<Record<LeadStatus, number> & { total: number }> {
    const database = await db();
    const pattern = `%${query.trim()}%`;
    const rows = query.trim()
        ? await database
              .select({ status: leads.status, count: count() })
              .from(leads)
              .where(or(like(leads.name, pattern), like(leads.phoneNumber, pattern)))
              .groupBy(leads.status)
              .all()
        : await database
              .select({ status: leads.status, count: count() })
              .from(leads)
              .groupBy(leads.status)
              .all();

    const counts: Record<LeadStatus, number> & { total: number } = {
        pending: 0,
        sold: 0,
        reversed: 0,
        abandoned: 0,
        total: 0,
    };

    for (const row of rows) {
        const rowCount = Number(row.count);
        counts[row.status] = rowCount;
        counts.total += rowCount;
    }

    return counts;
}

export async function updateLeadRow(id: string, lead: Partial<Lead>) {
    const changes: Partial<typeof leads.$inferInsert> = {};

    if (lead.phoneNumber !== undefined) changes.phoneNumber = lead.phoneNumber;
    if (lead.dateToCall !== undefined) changes.dateToCall = lead.dateToCall;
    if (lead.status !== undefined) changes.status = lead.status;
    if ("name" in lead) changes.name = lead.name ?? null;
    if ("idNumber" in lead) changes.idNumber = lead.idNumber?.trim() || null;
    if ("location" in lead) changes.location = lead.location ?? null;
    if ("residence" in lead) changes.residence = lead.residence ?? null;
    if ("package" in lead) changes.package = lead.package ?? null;
    if ("estateName" in lead) changes.estateName = lead.estateName ?? null;
    if ("apartmentName" in lead) changes.apartmentName = lead.apartmentName ?? null;
    if ("submissionId" in lead) changes.submissionId = lead.submissionId?.trim() || null;
    if (lead.createdAt !== undefined) changes.createdAt = lead.createdAt;
    if (lead.updatedAt !== undefined) changes.updatedAt = lead.updatedAt;

    if (Object.keys(changes).length === 0) return;

    const database = await db();
    await database.update(leads).set(changes).where(eq(leads.id, id));
}

export async function removeLead(id: string) {
    const database = await db();
    await database.delete(leads).where(eq(leads.id, id));
}

export async function submissionReceived(submissionId: string) {
    const database = await db();
    const row = await database
        .select({ submissionId: receivedSubmissions.submissionId })
        .from(receivedSubmissions)
        .where(eq(receivedSubmissions.submissionId, submissionId))
        .get();
    return row !== undefined;
}

export async function markSubmissionReceived(submissionId: string) {
    const database = await db();
    await database
        .insert(receivedSubmissions)
        .values({ submissionId, receivedAt: new Date().toISOString() })
        .onConflictDoNothing();
}
