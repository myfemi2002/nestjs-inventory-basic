import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InventoryService } from './inventory.service';

@Injectable()
export class InventoryScheduler {
  constructor(private readonly inventoryService: InventoryService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleLowStockCheck(): Promise<void> {
    await this.inventoryService.logLowStockProducts();
  }
}
