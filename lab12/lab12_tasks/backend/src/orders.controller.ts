import { Body, Controller, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { LoginGuard } from "./login.guard";
import type { CustomerRequest } from "./login.guard";
import { PositiveIntegerPipe } from "./positive-integer.pipe";

@Controller("orders")
@UseGuards(LoginGuard)
export class OrdersController
{
    constructor(private readonly ordersService: OrdersService)
    {
    }

    @Post()
    placeOrder(@Req() request: CustomerRequest, @Body("recipientName") recipientName: unknown, @Body("depot") depot: unknown)
    {
        console.log("Controller: place order");
        return this.ordersService.placeOrder(request.customerId, recipientName, depot);
    }

    @Get(":id")
    getOrder(@Req() request: CustomerRequest, @Param("id", PositiveIntegerPipe) id: number)
    {
        console.log("Controller: get order");
        return this.ordersService.getOrder(id, request.customerId);
    }
}
