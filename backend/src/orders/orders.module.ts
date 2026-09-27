import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CustomersModule } from '../customers/customers.module.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { OrderItem } from './order-item.entity.js';
import { Order } from './order.entity.js';
import { WhatsappService } from './whatsapp.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]),
    CustomersModule,
    AuthModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, WhatsappService],
  exports: [OrdersService],
})
export class OrdersModule {}
