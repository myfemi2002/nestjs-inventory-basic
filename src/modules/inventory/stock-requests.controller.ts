import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateStockRequestDto } from './dto/create-stock-request.dto';
import { InventoryService } from './inventory.service';

@Controller('stock-requests')
export class StockRequestsController {
  constructor(private readonly inventoryService: InventoryService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateStockRequestDto) {
    return this.inventoryService.createStockRequest(dto);
  }
}
