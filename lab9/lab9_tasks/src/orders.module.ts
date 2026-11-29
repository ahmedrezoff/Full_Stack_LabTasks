import { Module } from "@nestjs/common";
import { CartModule } from "./cart.module";
import { OrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";
import { AccountsModule } from "./accounts.module";
import { LoginGuard } from "./login.guard";

@Module({
    imports: [CartModule, AccountsModule],
    controllers: [OrdersController],
    providers: [OrdersService, LoginGuard]
})
export class OrdersModule
{
}
