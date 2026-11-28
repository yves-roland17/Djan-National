import * as bcrypt from 'bcryptjs';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const admin = await this.prisma.admin.findUnique({ where: { email } });
    if (!admin || !(await bcrypt.compare(dto.password, admin.password))) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    const payload = { sub: admin.id, email: admin.email };
    return {
      accessToken: this.jwtService.sign(payload),
      admin: { id: admin.id, email: admin.email },
    };
  }

  async createAdmin(email: string, password: string) {
    if (password.length < 12) {
      throw new ConflictException(
        'Le mot de passe administrateur doit contenir au moins 12 caractères',
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingAdmin) {
      throw new ConflictException(
        'Un administrateur existe déjà pour cet e-mail',
      );
    }

    const savedAdmin = await this.prisma.admin.create({
      data: {
        email: normalizedEmail,
        password: await bcrypt.hash(password, 10),
      },
    });
    return { id: savedAdmin.id, email: savedAdmin.email };
  }
}
