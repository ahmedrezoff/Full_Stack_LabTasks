import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ProductsService } from "./products.service";
import { DatabaseService } from "./database.service";

type CartItem = {
    id: number;
    name: string;
    price: number;
    quantity: number;
};

@Injectable()
export class CartService
{
    constructor(
        private readonly productsService: ProductsService,
        private readonly database: DatabaseService
    )
    {
    }

    getCart()
    {
        const items = this.database.connection.prepare(`
            SELECT p.id, p.name, p.price_cents / 100.0 AS price, c.quantity
            FROM cart c JOIN products p ON c.product_id = p.id ORDER BY p.id
        `).all() as CartItem[];

        // Cents mein hisaab karte hain taake total sahi rahe.
        const subtotalCents = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
        const freightCents = items.length > 0 ? 1250 : 0;
        return {
            items,
            subtotal: subtotalCents / 100,
            freight: freightCents / 100,
            total: (subtotalCents + freightCents) / 100
        };
    }

    addItem(productId: number, quantity: unknown = 1)
    {
        const amount = this.checkQuantity(quantity);
        this.productsService.getProduct(productId);

        return this.database.transaction(() =>
        {
            const existing = this.database.connection.prepare(
                "SELECT quantity FROM cart WHERE product_id = ?"
            ).get(productId);
            const total = this.checkQuantity(Number(existing?.quantity || 0) + amount);

            this.database.connection.prepare(`
                INSERT INTO cart (product_id, quantity) VALUES (?, ?)
                ON CONFLICT(product_id) DO UPDATE SET quantity = excluded.quantity
            `).run(productId, total);
            return this.getCart();
        });
    }

    updateItem(id: number, quantity: unknown)
    {
        const amount = this.checkQuantity(quantity);
        return this.database.transaction(() =>
        {
            const result = this.database.connection.prepare(
                "UPDATE cart SET quantity = ? WHERE product_id = ?"
            ).run(amount, id);
            if (result.changes === 0)
            {
                throw new NotFoundException("Item not in cart");
            }
            return this.getCart();
        });
    }

    removeItem(id: number)
    {
        return this.database.transaction(() =>
        {
            const result = this.database.connection.prepare(
                "DELETE FROM cart WHERE product_id = ?"
            ).run(id);
            if (result.changes === 0)
            {
                throw new NotFoundException("Item not in cart");
            }
            return this.getCart();
        });
    }

    clearCart()
    {
        this.database.connection.prepare("DELETE FROM cart").run();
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
