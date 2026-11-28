import {
  HttpException,
  HttpStatus,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RateLimitGuard } from './rate-limit.guard.js';

describe('RateLimitGuard', () => {
  it('enforces route limits and reports the reset delay', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue({ limit: 2, ttl: 60_000 }),
    };
    const response = { setHeader: vi.fn() };
    const request = {
      ip: '192.0.2.10',
      method: 'POST',
      path: '/auth/login',
      route: { path: '/login' },
      socket: { remoteAddress: '127.0.0.1' },
    };
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => request,
        getResponse: () => response,
      }),
    } as unknown as ExecutionContext;
    const guard = new RateLimitGuard(reflector as unknown as Reflector);

    expect(guard.canActivate(context)).toBe(true);
    expect(guard.canActivate(context)).toBe(true);
    let error: unknown;
    try {
      guard.canActivate(context);
    } catch (caught) {
      error = caught;
    }

    if (!(error instanceof HttpException)) {
      throw new Error('Expected the rate limiter to reject the request');
    }
    expect(error.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
    expect(response.setHeader).toHaveBeenCalledWith('Retry-After', '60');
  });
});
