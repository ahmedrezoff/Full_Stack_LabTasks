import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "./database.service";

type Product = { id: number; name: string; price: number };

@Injectable()
export class ProductsService
{
    constructor(private readonly database: DatabaseService)
    {
    }

    async getProducts()
    {
        const result = await this.database.connection.query<Product>(
            "SELECT id, name, price_cents::float8 / 100 AS price FROM products ORDER BY id"
        );
        return result.rows;
    }

    async getProduct(id: number)
    {
        const result = await this.database.connection.query<Product>(
            "SELECT id, name, price_cents::float8 / 100 AS price FROM products WHERE id = $1", [id]
        );
        if (!result.rows[0])
        {
            throw new NotFoundException("Product not found");
        }
        return result.rows[0];
    }
}
