import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common";
import type { Request, Response } from "express";

@Catch()
export class ErrorFilter implements ExceptionFilter
{
    catch(error: unknown, host: ArgumentsHost)
    {
        const request = host.switchToHttp().getRequest<Request>();
        const response = host.switchToHttp().getResponse<Response>();
        let statusCode = 500;
        let message = "Server error";

        if (error instanceof HttpException)
        {
            statusCode = error.getStatus();
            message = error.message;
        }
        else
        {
            console.error(error);
        }

        console.log("Filter: " + statusCode + " " + request.originalUrl);
        response.status(statusCode).json({ statusCode, message, path: request.originalUrl });
    }
}
