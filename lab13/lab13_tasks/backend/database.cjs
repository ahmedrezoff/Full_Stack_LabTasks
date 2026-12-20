const fs = require("node:fs");
const path = require("node:path");
const { Pool } = require("pg");

function openDatabase()
{
    const envFile = path.join(__dirname, ".env");
    if (fs.existsSync(envFile))
    {
        process.loadEnvFile(envFile);
    }
    if (!process.env.DATABASE_URL && !process.env.PGHOST)
    {
        throw new Error("Configure DATABASE_URL or the PostgreSQL connection variables first");
    }
    return new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
}

module.exports = { openDatabase };
