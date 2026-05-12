import { Controller, Get, Query } from '@nestjs/common';
import { QueryProductsDto } from './dto/query-products.dto';
import { InventoryService } from './inventory.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll(@Query() query: QueryProductsDto) {
    return this.inventoryService.getPublicProducts(query);
  }
}
