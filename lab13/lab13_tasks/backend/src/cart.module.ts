import { Module } from "@nestjs/common";
import { CartController } from "./cart.controller";
import { CartService } from "./cart.service";
import { ProductsModule } from "./products.module";
import { DatabaseModule } from "./database.module";
import { AccountsModule } from "./accounts.module";
import { LoginGuard } from "./login.guard";

@Module({
    imports: [ProductsModule, DatabaseModule, AccountsModule],
    controllers: [CartController],
    providers: [CartService, LoginGuard],
    exports: [CartService]
})
export class CartModule
{
}
