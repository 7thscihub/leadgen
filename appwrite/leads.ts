import { Permission, Role } from "react-native-appwrite";
import { Lead } from "@/types/lead";
import { getAccount, getLeadTableConfig, getTablesDB } from "./client";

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
                fullName: lead.name ?? "",
                PhoneNumber: lead.phoneNumber,
                idNumber: lead.idNumber ?? "",
                dateToCall: lead.dateToCall,
                TimeToCall: [],
                package: lead.package ?? "",
                location: lead.location ?? "",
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
