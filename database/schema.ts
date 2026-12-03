import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { LeadStatus, Residency } from "../types/lead";

export const leads = sqliteTable("leads", {
    id: text("id").primaryKey().notNull(),
    idNumber: text("idNumber").unique(),
    phoneNumber: text("phoneNumber").notNull(),
    dateToCall: text("dateToCall").notNull(),
    status: text("status").$type<LeadStatus>().notNull(),
    name: text("name"),
    location: text("location"),
    residence: text("residence").$type<Residency>(),
    package: text("package"),
    estateName: text("estateName"),
    apartmentName: text("apartmentName"),
    submissionId: text("submissionId").unique(),
    createdAt: text("createdAt").notNull(),
    updatedAt: text("updatedAt").notNull(),
});


export const receivedSubmissions = sqliteTable("received_submissions", {
    submissionId: text("submissionId").primaryKey().notNull(),
    receivedAt: text("receivedAt").notNull(),
});
