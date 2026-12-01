import { type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export interface RateLimitOptions {
    limit: number;
    ttl: number;
}
export declare const RateLimit: (options: RateLimitOptions) => import("@nestjs/common").CustomDecorator<string>;
export declare class RateLimitGuard implements CanActivate {
    private readonly reflector;
    private readonly requests;
    private requestsSinceCleanup;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean;
    private cleanupExpiredEntries;
}
