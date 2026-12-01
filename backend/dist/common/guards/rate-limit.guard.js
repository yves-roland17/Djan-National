var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { HttpException, HttpStatus, Injectable, SetMetadata, } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
const RATE_LIMIT_METADATA = 'rate-limit-options';
const DEFAULT_RATE_LIMIT = { limit: 30, ttl: 60_000 };
export const RateLimit = (options) => SetMetadata(RATE_LIMIT_METADATA, options);
let RateLimitGuard = class RateLimitGuard {
    reflector;
    requests = new Map();
    requestsSinceCleanup = 0;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const options = this.reflector.getAllAndOverride(RATE_LIMIT_METADATA, [
            context.getHandler(),
            context.getClass(),
        ]) ?? DEFAULT_RATE_LIMIT;
        const clientIp = request.ip || request.socket.remoteAddress || 'unknown';
        const route = request.route?.path ?? request.path;
        const key = `${request.method}:${route}:${clientIp}`;
        const now = Date.now();
        let entry = this.requests.get(key);
        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + options.ttl };
            this.requests.set(key, entry);
        }
        if (entry.count >= options.limit) {
            response.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
            throw new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
        }
        entry.count += 1;
        this.cleanupExpiredEntries(now);
        return true;
    }
    cleanupExpiredEntries(now) {
        this.requestsSinceCleanup += 1;
        if (this.requestsSinceCleanup < 256)
            return;
        this.requestsSinceCleanup = 0;
        for (const [key, entry] of this.requests) {
            if (entry.resetAt <= now)
                this.requests.delete(key);
        }
    }
};
RateLimitGuard = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [Reflector])
], RateLimitGuard);
export { RateLimitGuard };
//# sourceMappingURL=rate-limit.guard.js.map