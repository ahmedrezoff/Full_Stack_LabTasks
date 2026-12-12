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

    async getCart(client: Pool | PoolClient = this.database.connection)
    {
        const result = await client.query<CartItem>(`
            SELECT p.id, p.name, p.price_cents::float8 / 100 AS price, c.quantity
            FROM cart c JOIN products p ON c.product_id = p.id ORDER BY p.id
        `);
        const items = result.rows;
        const subtotalCents = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
        const freightCents = items.length > 0 ? 1250 : 0;
        return { items, subtotal: subtotalCents / 100, freight: freightCents / 100, total: (subtotalCents + freightCents) / 100 };
    }

    async addItem(productId: number, quantity: unknown = 1)
    {
        const amount = this.checkQuantity(quantity);
        await this.productsService.getProduct(productId);
        return this.database.transaction(async client =>
        {
            // Cart ki requests ek waqt mein ek tabdeeli save karti hain.
            await client.query("LOCK TABLE cart IN EXCLUSIVE MODE");
            const existing = await client.query("SELECT quantity FROM cart WHERE product_id = $1", [productId]);
            const total = this.checkQuantity((existing.rows[0]?.quantity || 0) + amount);
            await client.query(`
                INSERT INTO cart (product_id, quantity) VALUES ($1, $2)
                ON CONFLICT(product_id) DO UPDATE SET quantity = excluded.quantity
            `, [productId, total]);
            return this.getCart(client);
        });
    }

    async updateItem(id: number, quantity: unknown)
    {
        const amount = this.checkQuantity(quantity);
        return this.database.transaction(async client =>
        {
            await client.query("LOCK TABLE cart IN EXCLUSIVE MODE");
            const result = await client.query("UPDATE cart SET quantity = $1 WHERE product_id = $2", [amount, id]);
            if (result.rowCount === 0)
            {
                throw new NotFoundException("Item not in cart");
            }
            return this.getCart(client);
        });
    }

    async removeItem(id: number)
    {
        return this.database.transaction(async client =>
        {
            await client.query("LOCK TABLE cart IN EXCLUSIVE MODE");
            const result = await client.query("DELETE FROM cart WHERE product_id = $1", [id]);
            if (result.rowCount === 0)
            {
                throw new NotFoundException("Item not in cart");
            }
            return this.getCart(client);
        });
    }

    async clearCart(client: PoolClient)
    {
        await client.query("DELETE FROM cart");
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
