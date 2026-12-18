import { Injectable, NestMiddleware } from "@nestjs/common";
import type { Request, Response, NextFunction } from "express";

@Injectable()
export class RequestMiddleware implements NestMiddleware
{
    use(request: Request, response: Response, next: NextFunction)
    {
        console.log("Middleware: " + request.method + " " + request.originalUrl);
        next();
    }
}
