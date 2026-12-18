import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { Pool, PoolClient } from "pg";
import { ProductsService } from "./products.service";
import { DatabaseService } from "./database.service";

type CartItem = { id: number; name: string; price: number; quantity: number };

@Injectable()
export class CartService
{
    constructor(
        private readonly productsService: ProductsService,
        private readonly database: DatabaseService
    )
    {
    }

    async getCart(customerId: number, client: Pool | PoolClient = this.database.connection)
    {
        const result = await client.query<CartItem>(`
            SELECT p.id, p.name, p.price_cents::float8 / 100 AS price, c.quantity
            FROM cart c JOIN products p ON c.product_id = p.id WHERE c.customer_id = $1 ORDER BY p.id
        `, [customerId]);
        const items = result.rows;
        const subtotalCents = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
        const freightCents = items.length > 0 ? 1250 : 0;
        return { items, subtotal: subtotalCents / 100, freight: freightCents / 100, total: (subtotalCents + freightCents) / 100 };
    }

    async addItem(customerId: number, productId: number, quantity: unknown = 1)
    {
        const amount = this.checkQuantity(quantity);
        await this.productsService.getProduct(productId);
        return this.database.transaction(async client =>
        {
            // Cart ki requests ek waqt mein ek tabdeeli save karti hain.
            await client.query("SELECT pg_advisory_xact_lock(12, $1)", [customerId]);
            const existing = await client.query("SELECT quantity FROM cart WHERE customer_id = $1 AND product_id = $2", [customerId, productId]);
            const total = this.checkQuantity((existing.rows[0]?.quantity || 0) + amount);
            await client.query(`
                INSERT INTO cart (customer_id, product_id, quantity) VALUES ($1, $2, $3)
                ON CONFLICT(customer_id, product_id) DO UPDATE SET quantity = excluded.quantity
            `, [customerId, productId, total]);
            return this.getCart(customerId, client);
        });
    }

    async updateItem(customerId: number, id: number, quantity: unknown)
    {
        const amount = this.checkQuantity(quantity);
        return this.database.transaction(async client =>
        {
            await client.query("SELECT pg_advisory_xact_lock(12, $1)", [customerId]);
            const result = await client.query("UPDATE cart SET quantity = $1 WHERE customer_id = $2 AND product_id = $3", [amount, customerId, id]);
            if (result.rowCount === 0)
            {
                throw new NotFoundException("Item not in cart");
            }
            return this.getCart(customerId, client);
        });
    }

    async removeItem(customerId: number, id: number)
    {
        return this.database.transaction(async client =>
        {
            await client.query("SELECT pg_advisory_xact_lock(12, $1)", [customerId]);
            const result = await client.query("DELETE FROM cart WHERE customer_id = $1 AND product_id = $2", [customerId, id]);
            if (result.rowCount === 0)
            {
                throw new NotFoundException("Item not in cart");
            }
            return this.getCart(customerId, client);
        });
    }

    async clearCart(customerId: number, client: PoolClient)
    {
        await client.query("DELETE FROM cart WHERE customer_id = $1", [customerId]);
    }

    private checkQuantity(quantity: unknown)
    {
        if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 999)
        {
            throw new BadRequestException("Quantity must be a whole number from 1 to 999");
        }
        return quantity;
    }
}
