import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Pool, PoolClient } from "pg";

const { openDatabase } = require("../database.cjs") as { openDatabase: () => Pool };

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy
{
    readonly connection = openDatabase();

    async onModuleInit()
    {
        const result = await this.connection.query("SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1");
        if (result.rows[0]?.version !== 1)
        {
            throw new Error("Run npm run db:migrate and npm run db:seed before starting the server");
        }
    }

    async transaction<T>(operation: (client: PoolClient) => Promise<T>): Promise<T>
    {
        const client = await this.connection.connect();
        try
        {
            await client.query("BEGIN");
            const result = await operation(client);
            await client.query("COMMIT");
            return result;
        }
        catch (error)
        {
            await client.query("ROLLBACK");
            throw error;
        }
        finally
        {
            client.release();
        }
    }

    async onModuleDestroy()
    {
        await this.connection.end();
    }
}
