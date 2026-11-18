import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CustomersModule } from '../customers/customers.module.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { WhatsappService } from './whatsapp.service.js';

@Module({
  imports: [
    CustomersModule,
    AuthModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, WhatsappService],
  exports: [OrdersService],
})
export class OrdersModule {}
