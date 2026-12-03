import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "./database.service";

type Product = { id: number; name: string; price: number };

@Injectable()
export class ProductsService
{
    constructor(private readonly database: DatabaseService)
    {
    }

    getProducts()
    {
        return this.database.connection.prepare(
            "SELECT id, name, price_cents / 100.0 AS price FROM products ORDER BY id"
        ).all() as Product[];
    }

    getProduct(id: number)
    {
        const product = this.database.connection.prepare(
            "SELECT id, name, price_cents / 100.0 AS price FROM products WHERE id = ?"
        ).get(id) as Product | undefined;
        if (!product)
        {
            throw new NotFoundException("Product not found");
        }

        return product;
    }
}
