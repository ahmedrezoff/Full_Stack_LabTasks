import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CartService } from "./cart.service";
import { DatabaseService } from "./database.service";

type OrderRow = {
    id: number;
    customerId: number;
    recipientName: string;
    depot: string;
    subtotal: number;
    freight: number;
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

    placeOrder(customerId: number, recipientName: unknown, depot: unknown)
    {
        console.log("Service: place order");
        if (typeof recipientName !== "string" || !recipientName.trim() ||
            typeof depot !== "string" || !depot.trim())
        {
            throw new BadRequestException("Recipient name and depot are required");
        }

        return this.database.transaction(() =>
        {
            const cart = this.cartService.getCart();
            if (cart.items.length === 0)
            {
                throw new BadRequestException("Cart is empty");
            }

            const result = this.database.connection.prepare(`
                INSERT INTO orders (customer_id, recipient_name, depot, subtotal_cents, freight_cents)
                VALUES (?, ?, ?, ?, ?)
            `).run(customerId, recipientName.trim(), depot.trim(),
                Math.round(cart.subtotal * 100), Math.round(cart.freight * 100));
            const id = Number(result.lastInsertRowid);
            const insertItem = this.database.connection.prepare(`
                INSERT INTO order_items (order_id, product_id, name, price_cents, quantity)
                VALUES (?, ?, ?, ?, ?)
            `);
            for (const item of cart.items)
            {
                insertItem.run(id, item.id, item.name, Math.round(item.price * 100), item.quantity);
            }

            // Order aur cart ki tabdeeli ek hi transaction mein save hoti hai.
            this.cartService.clearCart();
            return this.getOrder(id, customerId);
        });
    }

    getOrder(id: number, customerId: number)
    {
        console.log("Service: get order");
        const order = this.database.connection.prepare(`
            SELECT id, customer_id AS customerId, recipient_name AS recipientName, depot,
                subtotal_cents / 100.0 AS subtotal, freight_cents / 100.0 AS freight
            FROM orders WHERE id = ? AND customer_id = ?
        `).get(id, customerId) as OrderRow | undefined;
        if (!order)
        {
            throw new NotFoundException("Order not found");
        }

        const items = this.database.connection.prepare(`
            SELECT product_id AS id, name, price_cents / 100.0 AS price, quantity
            FROM order_items WHERE order_id = ? ORDER BY product_id
        `).all();
        return { ...order, items, total: (Math.round(order.subtotal * 100) + Math.round(order.freight * 100)) / 100 };
    }
}
