import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        admin: {
            id: string;
            email: string;
        };
    }>;
    createAdmin(email: string, password: string): Promise<{
        id: string;
        email: string;
    }>;
}
