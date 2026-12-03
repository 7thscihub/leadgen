import * as SQLite from "expo-sqlite";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { Platform } from "react-native";
import migrations from "./migrations/migrations";
import * as schema from "./schema";

type LocalDatabase = ExpoSQLiteDatabase<typeof schema>;

let databasePromise: Promise<LocalDatabase> | null = null;

export function db() {
    if (!databasePromise) {
        databasePromise = initializeDatabase().catch((error: unknown) => {
            databasePromise = null;
            throw error;
        });
    }
    return databasePromise;
}

async function initializeDatabase(): Promise<LocalDatabase> {
    const connection = await SQLite.openDatabaseAsync("leadgen.db");
    await connection.execAsync(
        `PRAGMA journal_mode = ${Platform.OS === "web" ? "DELETE" : "WAL"};`,
    );

    const database = drizzle(connection, { schema });
    await migrate(database, migrations);
    return database;
}
