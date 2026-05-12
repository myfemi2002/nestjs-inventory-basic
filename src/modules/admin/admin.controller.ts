import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Response } from 'express';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateProductDto } from '../inventory/dto/create-product.dto';
import { CreateSaleDto } from '../inventory/dto/create-sale.dto';
import { CreateSupplierDto } from '../inventory/dto/create-supplier.dto';
import { UpdateProductDto } from '../inventory/dto/update-product.dto';
import { UpdateSupplierDto } from '../inventory/dto/update-supplier.dto';
import { InventoryService } from '../inventory/inventory.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('products')
  getProducts() {
    return this.inventoryService.getAllProducts();
  }

  @Post('products')
  createProduct(@Body() dto: CreateProductDto) {
    return this.inventoryService.createProduct(dto);
  }

  @Patch('products/:id')
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.inventoryService.updateProduct(id, dto);
  }

  @Delete('products/:id')
  deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryService.deleteProduct(id);
  }

  @Post('products/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, callback) => {
          const uniqueName = `${Date.now()}-${Math.round(
            Math.random() * 1e9,
          )}${extname(file.originalname)}`;
          callback(null, uniqueName);
        },
      }),
    }),
  )
  uploadProductImage(@UploadedFile() file: Express.Multer.File) {
    return {
      message: 'File uploaded successfully',
      imageUrl: `/uploads/${file.filename}`,
    };
  }

  @Get('suppliers')
  getSuppliers() {
    return this.inventoryService.getSuppliers();
  }

  @Post('suppliers')
  createSupplier(@Body() dto: CreateSupplierDto) {
    return this.inventoryService.createSupplier(dto);
  }

  @Patch('suppliers/:id')
  updateSupplier(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplierDto,
  ) {
    return this.inventoryService.updateSupplier(id, dto);
  }

  @Delete('suppliers/:id')
  deleteSupplier(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryService.deleteSupplier(id);
  }

  @Get('stock-requests')
  getStockRequests() {
    return this.inventoryService.getStockRequests();
  }

  @Post('sales')
  recordSale(@Body() dto: CreateSaleDto) {
    return this.inventoryService.recordSale(dto);
  }

  @Get('analytics/summary')
  getSummary() {
    return this.inventoryService.getAnalyticsSummary();
  }

  @Get('exports/products.csv')
  async exportProductsCsv(@Res() res: Response) {
    const csv = await this.inventoryService.exportProductsCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
    res.send(csv);
  }

  @Get('exports/analytics.pdf')
  async exportAnalyticsPdf(@Res() res: Response) {
    const pdfBuffer = await this.inventoryService.getAnalyticsPdfBuffer();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=inventory-analytics.pdf',
    );
    res.send(pdfBuffer);
  }
}
