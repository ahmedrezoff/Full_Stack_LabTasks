import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const envFile = new URL("../.env", import.meta.url);
if (existsSync(envFile))
{
    console.log("Using the existing Lab 13 .env");
}
else
{
    const password = randomBytes(24).toString("hex");
    writeFileSync(envFile, "POSTGRES_PASSWORD=" + password + "\n", { flag: "wx", mode: 0o600 });
    console.log("Created Lab 13 .env");
}
