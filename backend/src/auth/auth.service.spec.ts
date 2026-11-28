import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

vi.mock('bcryptjs', () => ({ compare: vi.fn(), hash: vi.fn() }));

describe('AuthService', () => {
  const prisma = { admin: { findUnique: vi.fn(), create: vi.fn() } };
  const jwtService = { sign: vi.fn() };
  const service = new AuthService(
    prisma as unknown as PrismaService,
    jwtService as unknown as JwtService,
  );

  beforeEach(() => vi.clearAllMocks());

  it('issues a token for a valid admin', async () => {
    prisma.admin.findUnique.mockResolvedValue({
      id: 'admin-id',
      email: 'admin@example.com',
      password: 'stored-hash',
    });
    vi.mocked(bcrypt.compare).mockResolvedValue(true);
    jwtService.sign.mockReturnValue('signed-token');

    await expect(
      service.login({ email: ' ADMIN@EXAMPLE.COM ', password: 'secret' }),
    ).resolves.toEqual({
      accessToken: 'signed-token',
      admin: { id: 'admin-id', email: 'admin@example.com' },
    });
  });

  it('rejects invalid credentials', async () => {
    prisma.admin.findUnique.mockResolvedValue(null);
    await expect(
      service.login({ email: 'admin@example.com', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
