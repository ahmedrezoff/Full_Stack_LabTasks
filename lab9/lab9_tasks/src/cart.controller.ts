import { Body, Controller, DefaultValuePipe, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { CartService } from "./cart.service";
import { PositiveIntegerPipe } from "./positive-integer.pipe";

@Controller("cart")
export class CartController
{
    constructor(private readonly cartService: CartService)
    {
    }

    @Get()
    getCart()
    {
        return this.cartService.getCart();
    }

    @Post("items")
    addItem(@Body("productId", PositiveIntegerPipe) productId: number,
        @Body("quantity", new DefaultValuePipe(1), PositiveIntegerPipe) quantity: number)
    {
        return this.cartService.addItem(productId, quantity);
    }

    @Patch("items/:id")
    updateItem(@Param("id", PositiveIntegerPipe) id: number,
        @Body("quantity", PositiveIntegerPipe) quantity: number)
    {
        return this.cartService.updateItem(id, quantity);
    }

    @Delete("items/:id")
    removeItem(@Param("id", PositiveIntegerPipe) id: number)
    {
        return this.cartService.removeItem(id);
    }
}
