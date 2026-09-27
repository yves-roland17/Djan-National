import { Customer } from './customer.entity.js';
import { EntityManager, Repository } from 'typeorm';
export declare class CustomersService {
    private readonly customerRepository;
    constructor(customerRepository: Repository<Customer>);
    findOrCreate(fullName: string, phone: string, address?: string, manager?: EntityManager): Promise<Customer>;
}
