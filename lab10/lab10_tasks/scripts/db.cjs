const fs = require("node:fs");
const path = require("node:path");
const { openDatabase } = require("../database.cjs");

const database = openDatabase();
try
{
    const command = process.argv[2];
    if (command === "check")
    {
        const result = database.prepare("PRAGMA quick_check").get();
        if (result.quick_check !== "ok") throw new Error("Database check failed");
        console.log("SQLite connection successful");
    }
    else
    {
        database.exec("BEGIN IMMEDIATE");
        try
        {
            const version = database.prepare("PRAGMA user_version").get().user_version;
            if (command === "migrate")
            {
                if (version === 0)
                {
                    database.exec(fs.readFileSync(path.join(__dirname, "..", "migrations", "001-store.sql"), "utf8"));
                }
                else if (version !== 1)
                {
                    throw new Error("Unsupported database schema version");
                }
                console.log("Database schema is up to date");
            }
            else if (command === "seed")
            {
                if (version !== 1) throw new Error("Run npm run db:migrate first");
                // Dobara seed karne se pehle se maujood records change nahi honge.
                const products = [
                    [1, "Mauser Pistol", 60000],
                    [2, "Elephant Rifle", 58000],
                    [3, "Semi-Auto Shotgun", 54000],
                    [4, "Advanced Camera", 54000],
                    [5, "LeMat Revolver", 31700],
                    [6, "Salizzo Bandolier", 35850]
                ];
                const insert = database.prepare("INSERT INTO products (id, name, price_cents) VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING");
                for (const product of products)
                {
                    insert.run(...product);
                }
                console.log("Six catalogue products are ready");
            }
            else
            {
                throw new Error("Unknown database command");
            }
            database.exec("COMMIT");
        }
        catch (error)
        {
            database.exec("ROLLBACK");
            throw error;
        }
    }
}
finally
{
    database.close();
}
