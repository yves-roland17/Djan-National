import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findOrCreate(
    fullName: string,
    phone: string,
    address?: string,
    tx?: Prisma.TransactionClient,
  ) {
    const repository = tx ?? this.prisma;
    let customer = await repository.customer.findUnique({ where: { phone } });

    if (!customer) {
      return repository.customer.create({
        data: { fullName, phone, address },
      });
    }

    const hasAddressChanged = address && address !== customer.address;
    const hasNameChanged = fullName !== customer.fullName;
    if (hasAddressChanged || hasNameChanged) {
      customer.fullName = fullName;
      if (address) customer.address = address;
      customer = await repository.customer.update({
        where: { id: customer.id },
        data: { fullName, address: address ?? customer.address },
      });
    }

    return customer;
  }
}
