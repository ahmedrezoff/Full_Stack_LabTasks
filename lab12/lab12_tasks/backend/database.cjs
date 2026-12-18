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
    if (!process.env.DATABASE_URL)
    {
        throw new Error("Run npm run setup:env and configure DATABASE_URL first");
    }
    return new Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
}

module.exports = { openDatabase };
