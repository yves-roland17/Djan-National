import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Admin } from './admin.entity.js';
import { AuthService } from './auth.service.js';

vi.mock('bcrypt', () => ({ compare: vi.fn(), hash: vi.fn() }));

describe('AuthService', () => {
  const repository = {
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };
  const jwtService = { sign: vi.fn() };
  const service = new AuthService(
    repository as unknown as Repository<Admin>,
    jwtService as unknown as JwtService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('issues a token for a valid admin and returns no password hash', async () => {
    const admin = {
      id: 'admin-id',
      email: 'admin@example.com',
      password: 'stored-hash',
    };
    repository.findOne.mockResolvedValue(admin);
    vi.mocked(bcrypt.compare).mockResolvedValue(true);
    jwtService.sign.mockReturnValue('signed-token');

    await expect(
      service.login({ email: ' ADMIN@EXAMPLE.COM ', password: 'secret' }),
    ).resolves.toEqual({
      accessToken: 'signed-token',
      admin: { id: 'admin-id', email: 'admin@example.com' },
    });
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { email: 'admin@example.com' },
    });
  });

  it('rejects invalid credentials', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.login({ email: 'admin@example.com', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('hashes a strong password when creating an admin', async () => {
    const admin = {
      id: 'admin-id',
      email: 'admin@example.com',
      password: 'bcrypt-hash',
    };
    repository.findOne.mockResolvedValue(null);
    vi.mocked(bcrypt.hash).mockResolvedValue('bcrypt-hash');
    repository.create.mockReturnValue(admin);
    repository.save.mockResolvedValue(admin);

    await expect(
      service.createAdmin('ADMIN@EXAMPLE.COM', 'very-long-password'),
    ).resolves.toEqual({ id: 'admin-id', email: 'admin@example.com' });
    expect(repository.create).toHaveBeenCalledWith({
      email: 'admin@example.com',
      password: 'bcrypt-hash',
    });
    expect(bcrypt.hash).toHaveBeenCalledWith('very-long-password', 10);
  });
});
