import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import type { Request, Response } from "express";
import { tap } from "rxjs/operators";

@Injectable()
export class TimingInterceptor implements NestInterceptor
{
    intercept(context: ExecutionContext, next: CallHandler)
    {
        const request = context.switchToHttp().getRequest<Request>();
        const response = context.switchToHttp().getResponse<Response>();
        const started = Date.now();
        console.log("Interceptor before: " + request.method + " " + request.originalUrl);

        return next.handle().pipe(tap({
            next: () =>
            {
                const elapsed = Date.now() - started;
                response.setHeader("X-Response-Time", elapsed + "ms");
                console.log("Interceptor after: " + elapsed + "ms");
            },
            error: () =>
            {
                console.log("Interceptor error: " + (Date.now() - started) + "ms");
            }
        }));
    }
}
