import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { DatabaseService } from "./database.service";

type Account = {
    id: number;
    name: string;
    email: string;
    salt: string;
    password_hash: string;
};

@Injectable()
export class AccountsService
{
    constructor(private readonly database: DatabaseService)
    {
    }

    register(name: unknown, email: unknown, password: unknown)
    {
        if (typeof name !== "string" || !name.trim())
        {
            throw new BadRequestException("Name is required");
        }

        const credentials = this.getCredentials(email, password);
        // Asli password ki jagah sirf uska hash rakhte hain.
        const salt = randomBytes(16).toString("hex");
        const passwordHash = scryptSync(credentials.password, salt, 64).toString("hex");
        const account = this.database.connection.prepare(`
            INSERT INTO accounts (name, email, salt, password_hash) VALUES (?, ?, ?, ?)
            ON CONFLICT(email) DO NOTHING RETURNING id, name, email
        `).get(name.trim(), credentials.email, salt, passwordHash);

        if (!account)
        {
            throw new ConflictException("Email already registered");
        }

        return account;
    }

    login(email: unknown, password: unknown)
    {
        const credentials = this.getCredentials(email, password);
        const account = this.database.connection.prepare(
            "SELECT * FROM accounts WHERE email = ?"
        ).get(credentials.email) as Account | undefined;

        if (!account || !timingSafeEqual(Buffer.from(account.password_hash, "hex"), scryptSync(credentials.password, account.salt, 64)))
        {
            throw new UnauthorizedException("Invalid email or password");
        }

        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        this.database.connection.prepare(
            "INSERT INTO sessions (token_hash, customer_id) VALUES (?, ?)"
        ).run(tokenHash, account.id);
        return { id: account.id, name: account.name, email: account.email, token };
    }

    getCustomerId(token: string)
    {
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const session = this.database.connection.prepare(
            "SELECT customer_id FROM sessions WHERE token_hash = ?"
        ).get(tokenHash);
        if (!session)
        {
            throw new UnauthorizedException("Invalid login token");
        }

        return Number(session.customer_id);
    }

    private getCredentials(email: unknown, password: unknown)
    {
        if (typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password.trim())
        {
            throw new BadRequestException("Email and password are required");
        }

        return { email: email.trim().toLowerCase(), password };
    }
}
