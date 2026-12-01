var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import * as bcrypt from 'bcryptjs';
import { ConflictException, Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async login(dto) {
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
    async createAdmin(email, password) {
        if (password.length < 12) {
            throw new ConflictException('Le mot de passe administrateur doit contenir au moins 12 caractères');
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingAdmin = await this.prisma.admin.findUnique({
            where: { email: normalizedEmail },
        });
        if (existingAdmin) {
            throw new ConflictException('Un administrateur existe déjà pour cet e-mail');
        }
        const savedAdmin = await this.prisma.admin.create({
            data: {
                email: normalizedEmail,
                password: await bcrypt.hash(password, 10),
            },
        });
        return { id: savedAdmin.id, email: savedAdmin.email };
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map