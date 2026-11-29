import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { ProductsModule } from "./products.module";
import { AccountsModule } from "./accounts.module";
import { CartModule } from "./cart.module";
import { OrdersModule } from "./orders.module";
import { RequestMiddleware } from "./request.middleware";
import { TimingInterceptor } from "./timing.interceptor";
import { ErrorFilter } from "./error.filter";
import { ProductsController } from "./products.controller";
import { AccountsController } from "./accounts.controller";
import { CartController } from "./cart.controller";
import { OrdersController } from "./orders.controller";

@Module({
    imports: [ProductsModule, AccountsModule, CartModule, OrdersModule],
    providers: [
        { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
        { provide: APP_FILTER, useClass: ErrorFilter }
    ]
})
export class AppModule implements NestModule
{
    configure(consumer: MiddlewareConsumer)
    {
        consumer.apply(RequestMiddleware).forRoutes(
            ProductsController, AccountsController, CartController, OrdersController
        );
    }
}
