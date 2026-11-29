import { Controller, Get, Param } from "@nestjs/common";
import { ProductsService } from "./products.service";
import { PositiveIntegerPipe } from "./positive-integer.pipe";

@Controller("products")
export class ProductsController
{
    constructor(private readonly productsService: ProductsService)
    {
    }

    @Get()
    getProducts()
    {
        return this.productsService.getProducts();
    }

    @Get(":id")
    getProduct(@Param("id", PositiveIntegerPipe) id: number)
    {
        return this.productsService.getProduct(id);
    }
}
