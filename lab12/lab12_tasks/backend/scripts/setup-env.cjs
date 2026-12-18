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
        "PORT=3012",
        "POSTGRES_USER=lab12",
        "POSTGRES_PASSWORD=" + password,
        "POSTGRES_DB=lab12_store",
        "DATABASE_URL=postgresql://lab12:" + password + "@127.0.0.1:5434/lab12_store",
        ""
    ].join("\n");
    fs.writeFileSync(target, value, { mode: 0o600 });
    console.log("Created .env for PostgreSQL on port 5434");
}
