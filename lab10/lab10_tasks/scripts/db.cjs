const fs = require("node:fs");
const path = require("node:path");
const { openDatabase } = require("../database.cjs");

async function main()
{
    const database = openDatabase();
    const client = await database.connect();
    try
    {
        const command = process.argv[2];
        if (command === "check")
        {
            const result = await client.query("SELECT current_database() AS database, version()");
            console.log("PostgreSQL connection successful: " + result.rows[0].database);
            return;
        }

        await client.query("BEGIN");
        try
        {
            await client.query("SELECT pg_advisory_xact_lock(241923, 10)");
            if (command === "migrate")
            {
                await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY)");
                const result = await client.query("SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1");
                if (result.rows.length === 0)
                {
                    await client.query(fs.readFileSync(path.join(__dirname, "..", "migrations", "001-store.sql"), "utf8"));
                    await client.query("INSERT INTO schema_migrations (version) VALUES (1)");
                }
                else if (result.rows[0].version !== 1)
                {
                    throw new Error("Unsupported database schema version");
                }
                console.log("PostgreSQL schema is up to date");
            }
            else if (command === "seed")
            {
                const products = [
                    [1, "Mauser Pistol", 60000], [2, "Elephant Rifle", 58000],
                    [3, "Semi-Auto Shotgun", 54000], [4, "Advanced Camera", 54000],
                    [5, "LeMat Revolver", 31700], [6, "Salizzo Bandolier", 35850]
                ];
                for (const product of products)
                {
                    await client.query(
                        "INSERT INTO products (id, name, price_cents) VALUES ($1, $2, $3) ON CONFLICT(id) DO NOTHING",
                        product
                    );
                }
                console.log("Six catalogue products are ready");
            }
            else
            {
                throw new Error("Unknown database command");
            }
            await client.query("COMMIT");
        }
        catch (error)
        {
            await client.query("ROLLBACK");
            throw error;
        }
    }
    finally
    {
        client.release();
        await database.end();
    }
}

main().catch(error =>
{
    console.error(error.message);
    process.exitCode = 1;
});
