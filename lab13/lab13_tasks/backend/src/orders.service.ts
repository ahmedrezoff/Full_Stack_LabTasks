import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { Pool, PoolClient } from "pg";
import { CartService } from "./cart.service";
import { DatabaseService } from "./database.service";

type OrderRow = {
    id: number; customerId: number; recipientName: string;
    depot: string; subtotal: number; freight: number;
};

@Injectable()
export class OrdersService
{
    constructor(
        private readonly cartService: CartService,
        private readonly database: DatabaseService
    )
    {
    }

    async placeOrder(customerId: number, recipientName: unknown, depot: unknown)
    {
        console.log("Service: place order");
        if (typeof recipientName !== "string" || !recipientName.trim() ||
            typeof depot !== "string" || !depot.trim())
        {
            throw new BadRequestException("Recipient name and depot are required");
        }

        return this.database.transaction(async client =>
        {
            await client.query("SELECT pg_advisory_xact_lock(12, $1)", [customerId]);
            const cart = await this.cartService.getCart(customerId, client);
            if (cart.items.length === 0)
            {
                throw new BadRequestException("Cart is empty");
            }
            const result = await client.query(`
                INSERT INTO orders (customer_id, recipient_name, depot, subtotal_cents, freight_cents)
                VALUES ($1, $2, $3, $4, $5) RETURNING id
            `, [customerId, recipientName.trim(), depot.trim(),
                Math.round(cart.subtotal * 100), Math.round(cart.freight * 100)]);
            const id = result.rows[0].id as number;
            for (const item of cart.items)
            {
                await client.query(`
                    INSERT INTO order_items (order_id, product_id, name, price_cents, quantity)
                    VALUES ($1, $2, $3, $4, $5)
                `, [id, item.id, item.name, Math.round(item.price * 100), item.quantity]);
            }
            // Order aur cart ki tabdeeli ek hi transaction mein save hoti hai.
            await this.cartService.clearCart(customerId, client);
            return this.getOrder(id, customerId, client);
        });
    }

    async getOrder(id: number, customerId: number, client: Pool | PoolClient = this.database.connection)
    {
        console.log("Service: get order");
        const result = await client.query<OrderRow>(`
            SELECT id, customer_id AS "customerId", recipient_name AS "recipientName", depot,
                subtotal_cents::float8 / 100 AS subtotal, freight_cents::float8 / 100 AS freight
            FROM orders WHERE id = $1 AND customer_id = $2
        `, [id, customerId]);
        const order = result.rows[0];
        if (!order)
        {
            throw new NotFoundException("Order not found");
        }
        const items = await client.query(`
            SELECT product_id AS id, name, price_cents::float8 / 100 AS price, quantity
            FROM order_items WHERE order_id = $1 ORDER BY product_id
        `, [id]);
        return { ...order, items: items.rows, total: (Math.round(order.subtotal * 100) + Math.round(order.freight * 100)) / 100 };
    }
}
