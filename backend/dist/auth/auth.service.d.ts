import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { Admin } from './admin.entity.js';
import { LoginDto } from './dto/login.dto.js';
export declare class AuthService {
    private readonly adminRepository;
    private readonly jwtService;
    constructor(adminRepository: Repository<Admin>, jwtService: JwtService);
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
