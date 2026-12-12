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

    async register(name: unknown, email: unknown, password: unknown)
    {
        if (typeof name !== "string" || !name.trim())
        {
            throw new BadRequestException("Name is required");
        }
        const credentials = this.getCredentials(email, password);
        // Asli password ki jagah sirf uska hash rakhte hain.
        const salt = randomBytes(16).toString("hex");
        const passwordHash = scryptSync(credentials.password, salt, 64).toString("hex");
        const result = await this.database.connection.query(`
            INSERT INTO accounts (name, email, salt, password_hash) VALUES ($1, $2, $3, $4)
            ON CONFLICT(email) DO NOTHING RETURNING id, name, email
        `, [name.trim(), credentials.email, salt, passwordHash]);
        if (!result.rows[0])
        {
            throw new ConflictException("Email already registered");
        }
        return result.rows[0];
    }

    async login(email: unknown, password: unknown)
    {
        const credentials = this.getCredentials(email, password);
        const result = await this.database.connection.query<Account>(
            "SELECT * FROM accounts WHERE email = $1", [credentials.email]
        );
        const account = result.rows[0];
        if (!account || !timingSafeEqual(Buffer.from(account.password_hash, "hex"), scryptSync(credentials.password, account.salt, 64)))
        {
            throw new UnauthorizedException("Invalid email or password");
        }

        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        await this.database.connection.query(
            "INSERT INTO sessions (token_hash, customer_id) VALUES ($1, $2)", [tokenHash, account.id]
        );
        return { id: account.id, name: account.name, email: account.email, token };
    }

    async getCustomerId(token: string)
    {
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const result = await this.database.connection.query(
            "SELECT customer_id FROM sessions WHERE token_hash = $1", [tokenHash]
        );
        if (!result.rows[0])
        {
            throw new UnauthorizedException("Invalid login token");
        }
        return result.rows[0].customer_id as number;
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
