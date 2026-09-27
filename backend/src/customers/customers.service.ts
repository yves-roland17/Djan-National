import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from './customer.entity.js';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async findOrCreate(
    fullName: string,
    phone: string,
    address?: string,
    manager?: EntityManager,
  ) {
    const repository = manager
      ? manager.getRepository(Customer)
      : this.customerRepository;
    let customer = await repository.findOne({ where: { phone } });

    if (!customer) {
      customer = repository.create({ fullName, phone, address });
      return repository.save(customer);
    }

    const hasAddressChanged = address && address !== customer.address;
    const hasNameChanged = fullName !== customer.fullName;
    if (hasAddressChanged || hasNameChanged) {
      customer.fullName = fullName;
      if (address) customer.address = address;
      customer = await repository.save(customer);
    }

    return customer;
  }
}
