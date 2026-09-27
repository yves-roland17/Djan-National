var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import * as bcrypt from 'bcrypt';
import { ConflictException, Injectable, UnauthorizedException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Admin } from './admin.entity.js';
let AuthService = class AuthService {
    adminRepository;
    jwtService;
    constructor(adminRepository, jwtService) {
        this.adminRepository = adminRepository;
        this.jwtService = jwtService;
    }
    async login(dto) {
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
    async createAdmin(email, password) {
        if (password.length < 12) {
            throw new ConflictException('Le mot de passe administrateur doit contenir au moins 12 caractères');
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingAdmin = await this.adminRepository.findOne({
            where: { email: normalizedEmail },
        });
        if (existingAdmin) {
            throw new ConflictException('Un administrateur existe déjà pour cet e-mail');
        }
        const admin = this.adminRepository.create({
            email: normalizedEmail,
            password: await bcrypt.hash(password, 10),
        });
        const savedAdmin = await this.adminRepository.save(admin);
        return { id: savedAdmin.id, email: savedAdmin.email };
    }
};
AuthService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Admin)),
    __metadata("design:paramtypes", [Repository,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map