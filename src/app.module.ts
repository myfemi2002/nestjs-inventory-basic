import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AppController } from './app.controller';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { Product } from './modules/inventory/entities/product.entity';
import { Sale } from './modules/inventory/entities/sale.entity';
import { StockRequest } from './modules/inventory/entities/stock-request.entity';
import { Supplier } from './modules/inventory/entities/supplier.entity';
import { InventoryModule } from './modules/inventory/inventory.module';
import { User } from './modules/users/entities/user.entity';
import { UsersModule } from './modules/users/users.module';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbType = configService.get<string>('DB_TYPE', 'sqlite');

        if (dbType === 'postgres') {
          return {
            type: 'postgres' as const,
            host: configService.get<string>('DB_HOST', 'localhost'),
            port: configService.get<number>('DB_PORT', 5432),
            username: configService.get<string>('DB_USERNAME', 'postgres'),
            password: configService.get<string>('DB_PASSWORD', 'postgres'),
            database: configService.get<string>('DB_NAME', 'inventory_db'),
            entities: [User, Supplier, Product, StockRequest, Sale],
            synchronize: true,
          };
        }

        return {
          type: 'sqlite' as const,
          database: join(process.cwd(), 'inventory.sqlite'),
          entities: [User, Supplier, Product, StockRequest, Sale],
          synchronize: true,
        };
      },
    }),
    UsersModule,
    AuthModule,
    InventoryModule,
    AdminModule,
  ],
})
export class AppModule {}
