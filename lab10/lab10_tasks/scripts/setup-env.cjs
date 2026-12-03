const fs = require("node:fs");
const path = require("node:path");

const target = path.join(__dirname, "..", ".env");
if (fs.existsSync(target))
{
    console.log(".env already exists");
}
else
{
    fs.copyFileSync(path.join(__dirname, "..", ".env.example"), target, fs.constants.COPYFILE_EXCL);
    console.log("Created .env for the local SQLite database");
}
