import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
export declare class CustomersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findOrCreate(fullName: string, phone: string, address?: string, tx?: Prisma.TransactionClient): Promise<{
        id: string;
        phone: string;
        fullName: string;
        address: string | null;
    }>;
}
