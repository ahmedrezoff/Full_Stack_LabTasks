import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import { AccountsService } from "./accounts.service";

export type CustomerRequest = Request & { customerId: number };

@Injectable()
export class LoginGuard implements CanActivate
{
    constructor(private readonly accountsService: AccountsService)
    {
    }

    async canActivate(context: ExecutionContext)
    {
        console.log("Guard: checking login token");
        const request = context.switchToHttp().getRequest<CustomerRequest>();
        const authorization = request.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer "))
        {
            throw new UnauthorizedException("Send your login token as Bearer token");
        }

        request.customerId = await this.accountsService.getCustomerId(authorization.slice(7));
        return true;
    }
}
