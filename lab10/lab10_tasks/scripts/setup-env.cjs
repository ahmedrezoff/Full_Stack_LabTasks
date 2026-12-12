const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");

const target = path.join(__dirname, "..", ".env");
if (fs.existsSync(target) && /^DATABASE_URL=/m.test(fs.readFileSync(target, "utf8")))
{
    console.log(".env already contains the PostgreSQL connection");
}
else
{
    const password = randomBytes(24).toString("hex");
    const value = [
        "PORT=3010",
        "POSTGRES_USER=lab10",
        "POSTGRES_PASSWORD=" + password,
        "POSTGRES_DB=lab10_store",
        "DATABASE_URL=postgresql://lab10:" + password + "@127.0.0.1:5433/lab10_store",
        ""
    ].join("\n");
    fs.writeFileSync(target, value, { mode: 0o600 });
    console.log("Created .env for PostgreSQL on port 5433");
}
