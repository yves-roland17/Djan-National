import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Order } from '../orders/order.entity.js';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fullName: string;

  @Column()
  phone: string;

  @Column({ type: 'varchar', nullable: true })
  address: string | null;

  @OneToMany(() => Order, (order) => order.customer)
  orders: Relation<Order[]>;
}
