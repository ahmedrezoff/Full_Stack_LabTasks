import { Module } from "@nestjs/common";
import { CartController } from "./cart.controller";
import { CartService } from "./cart.service";
import { ProductsModule } from "./products.module";
import { DatabaseModule } from "./database.module";

@Module({
    imports: [ProductsModule, DatabaseModule],
    controllers: [CartController],
    providers: [CartService],
    exports: [CartService]
})
export class CartModule
{
}
