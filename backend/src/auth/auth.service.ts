import * as bcrypt from 'bcrypt';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Admin } from './admin.entity.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const admin = await this.adminRepository.findOne({ where: { email } });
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
    const existingAdmin = await this.adminRepository.findOne({
      where: { email: normalizedEmail },
    });
    if (existingAdmin) {
      throw new ConflictException(
        'Un administrateur existe déjà pour cet e-mail',
      );
    }

    const admin = this.adminRepository.create({
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
    });
    const savedAdmin = await this.adminRepository.save(admin);
    return { id: savedAdmin.id, email: savedAdmin.email };
  }
}
