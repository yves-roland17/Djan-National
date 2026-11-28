import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

export interface RateLimitOptions {
  limit: number;
  ttl: number;
}

const RATE_LIMIT_METADATA = 'rate-limit-options';
const DEFAULT_RATE_LIMIT: RateLimitOptions = { limit: 30, ttl: 60_000 };

export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_METADATA, options);

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly requests = new Map<string, RateLimitEntry>();
  private requestsSinceCleanup = 0;

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const options =
      this.reflector.getAllAndOverride<RateLimitOptions>(RATE_LIMIT_METADATA, [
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
      response.setHeader(
        'Retry-After',
        String(Math.ceil((entry.resetAt - now) / 1000)),
      );
      throw new HttpException(
        'Too Many Requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    entry.count += 1;
    this.cleanupExpiredEntries(now);
    return true;
  }

  private cleanupExpiredEntries(now: number) {
    this.requestsSinceCleanup += 1;
    if (this.requestsSinceCleanup < 256) return;

    this.requestsSinceCleanup = 0;
    for (const [key, entry] of this.requests) {
      if (entry.resetAt <= now) this.requests.delete(key);
    }
  }
}
