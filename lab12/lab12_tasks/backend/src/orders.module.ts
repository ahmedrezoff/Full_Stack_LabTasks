import { Module } from "@nestjs/common";
import { CartModule } from "./cart.module";
import { OrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";
import { AccountsModule } from "./accounts.module";
import { LoginGuard } from "./login.guard";
import { DatabaseModule } from "./database.module";

@Module({
    imports: [CartModule, AccountsModule, DatabaseModule],
    controllers: [OrdersController],
    providers: [OrdersService, LoginGuard]
})
export class OrdersModule
{
}
