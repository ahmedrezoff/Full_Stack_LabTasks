import { Body, Controller, DefaultValuePipe, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { CartService } from "./cart.service";
import { PositiveIntegerPipe } from "./positive-integer.pipe";
import { LoginGuard } from "./login.guard";
import type { CustomerRequest } from "./login.guard";

@Controller("cart")
@UseGuards(LoginGuard)
export class CartController
{
    constructor(private readonly cartService: CartService)
    {
    }

    @Get()
    getCart(@Req() request: CustomerRequest)
    {
        return this.cartService.getCart(request.customerId);
    }

    @Post("items")
    addItem(@Req() request: CustomerRequest, @Body("productId", PositiveIntegerPipe) productId: number,
        @Body("quantity", new DefaultValuePipe(1), PositiveIntegerPipe) quantity: number)
    {
        return this.cartService.addItem(request.customerId, productId, quantity);
    }

    @Patch("items/:id")
    updateItem(@Req() request: CustomerRequest, @Param("id", PositiveIntegerPipe) id: number,
        @Body("quantity", PositiveIntegerPipe) quantity: number)
    {
        return this.cartService.updateItem(request.customerId, id, quantity);
    }

    @Delete("items/:id")
    removeItem(@Req() request: CustomerRequest, @Param("id", PositiveIntegerPipe) id: number)
    {
        return this.cartService.removeItem(request.customerId, id);
    }
}
