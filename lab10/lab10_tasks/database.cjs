const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

function openDatabase()
{
    const envFile = path.join(__dirname, ".env");
    if (fs.existsSync(envFile))
    {
        process.loadEnvFile(envFile);
    }

    const file = path.resolve(__dirname, process.env.DB_PATH || "data/store.sqlite");
    fs.mkdirSync(path.dirname(file), { recursive: true });

    const database = new DatabaseSync(file);
    database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;");
    return database;
}

module.exports = { openDatabase };
