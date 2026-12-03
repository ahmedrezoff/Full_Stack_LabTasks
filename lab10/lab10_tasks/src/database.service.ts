import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { DatabaseSync } from "node:sqlite";

const { openDatabase } = require("../database.cjs") as { openDatabase: () => DatabaseSync };

@Injectable()
export class DatabaseService implements OnModuleDestroy
{
    readonly connection: DatabaseSync;

    constructor()
    {
        this.connection = openDatabase();
        const version = this.connection.prepare("PRAGMA user_version").get();
        if (version?.user_version !== 1)
        {
            this.connection.close();
            throw new Error("Run npm run db:migrate and npm run db:seed before starting the server");
        }
    }

    transaction<T>(operation: () => T): T
    {
        this.connection.exec("BEGIN IMMEDIATE");
        try
        {
            const result = operation();
            this.connection.exec("COMMIT");
            return result;
        }
        catch (error)
        {
            this.connection.exec("ROLLBACK");
            throw error;
        }
    }

    onModuleDestroy()
    {
        this.connection.close();
    }
}
