import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Sale } from './entities/sale.entity';
import { StockRequest } from './entities/stock-request.entity';
import { Supplier } from './entities/supplier.entity';
import { InventoryScheduler } from './inventory.scheduler';
import { InventoryService } from './inventory.service';
import { ProductsController } from './products.controller';
import { StockRequestsController } from './stock-requests.controller';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Product, Supplier, StockRequest, Sale]),
  ],
  controllers: [ProductsController, StockRequestsController],
  providers: [InventoryService, InventoryScheduler],
  exports: [InventoryService],
})
export class InventoryModule {}
