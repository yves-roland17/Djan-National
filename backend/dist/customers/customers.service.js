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
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from './customer.entity.js';
import { Repository } from 'typeorm';
let CustomersService = class CustomersService {
    customerRepository;
    constructor(customerRepository) {
        this.customerRepository = customerRepository;
    }
    async findOrCreate(fullName, phone, address, manager) {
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
            if (address)
                customer.address = address;
            customer = await repository.save(customer);
        }
        return customer;
    }
};
CustomersService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Customer)),
    __metadata("design:paramtypes", [Repository])
], CustomersService);
export { CustomersService };
//# sourceMappingURL=customers.service.js.map