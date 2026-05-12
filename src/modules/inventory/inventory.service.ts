import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import PDFDocument from 'pdfkit';
import { ILike, LessThanOrEqual, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { Supplier } from './entities/supplier.entity';
import { StockRequest } from './entities/stock-request.entity';
import { Sale } from './entities/sale.entity';
import { QueryProductsDto } from './dto/query-products.dto';
import { CreateStockRequestDto } from './dto/create-stock-request.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { CreateSaleDto } from './dto/create-sale.dto';

@Injectable()
export class InventoryService implements OnModuleInit {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Supplier)
    private readonly suppliersRepository: Repository<Supplier>,
    @InjectRepository(StockRequest)
    private readonly stockRequestsRepository: Repository<StockRequest>,
    @InjectRepository(Sale)
    private readonly salesRepository: Repository<Sale>,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const supplierCount = await this.suppliersRepository.count();
    if (supplierCount === 0) {
      const suppliers = await this.suppliersRepository.save([
        {
          name: 'Prime Supplies',
          contactEmail: 'sales@prime.test',
          phone: '08000000001',
          company: 'Prime Supplies Ltd',
        },
        {
          name: 'Nova Wholesale',
          contactEmail: 'hello@nova.test',
          phone: '08000000002',
          company: 'Nova Wholesale',
        },
      ]);

      await this.productsRepository.save([
        {
          name: 'Warehouse Scanner',
          sku: 'INV-001',
          category: 'Electronics',
          description: 'Handheld barcode scanner for warehouse operations.',
          price: 125.5,
          quantity: 8,
          supplier: suppliers[0],
        },
        {
          name: 'Packing Tape',
          sku: 'INV-002',
          category: 'Packaging',
          description: 'Heavy-duty transparent packing tape.',
          price: 4.99,
          quantity: 45,
          supplier: suppliers[1],
        },
        {
          name: 'Office Chair',
          sku: 'INV-003',
          category: 'Furniture',
          description: 'Ergonomic office chair with mesh back.',
          price: 89.99,
          quantity: 5,
          supplier: suppliers[0],
        },
      ]);
    }

    const salesCount = await this.salesRepository.count();
    if (salesCount === 0) {
      const products = await this.productsRepository.find();
      if (products.length > 0) {
        await this.salesRepository.save([
          {
            product: products[0],
            quantity: 3,
            totalAmount: Number(products[0].price) * 3,
          },
          {
            product: products[1],
            quantity: 10,
            totalAmount: Number(products[1].price) * 10,
          },
        ]);
      }
    }
  }

  async getPublicProducts(query: QueryProductsDto): Promise<Product[]> {
    const threshold = this.getLowStockThreshold();
    const where: Array<Record<string, unknown>> = [];

    if (query.search) {
      where.push({ name: ILike(`%${query.search}%`) });
      where.push({ sku: ILike(`%${query.search}%`) });
      where.push({ category: ILike(`%${query.search}%`) });
    }

    const baseProducts = where.length
      ? await this.productsRepository.find({ where })
      : await this.productsRepository.find();

    return baseProducts.filter((product) => {
      if (query.category && product.category !== query.category) {
        return false;
      }
      if (query.lowStock && product.quantity > threshold) {
        return false;
      }
      if (query.supplierId && product.supplier.id !== Number(query.supplierId)) {
        return false;
      }
      return true;
    });
  }

  async createStockRequest(dto: CreateStockRequestDto): Promise<StockRequest> {
    const product = await this.productsRepository.findOne({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const stockRequest = this.stockRequestsRepository.create({
      requesterName: dto.requesterName,
      requesterEmail: dto.requesterEmail,
      quantity: dto.quantity,
      product,
    });

    return this.stockRequestsRepository.save(stockRequest);
  }

  getStockRequests(): Promise<StockRequest[]> {
    return this.stockRequestsRepository.find({
      order: { id: 'DESC' },
    });
  }

  getAllProducts(): Promise<Product[]> {
    return this.productsRepository.find({ order: { id: 'ASC' } });
  }

  async createProduct(dto: CreateProductDto): Promise<Product> {
    const supplier = await this.suppliersRepository.findOne({
      where: { id: dto.supplierId },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    const product = this.productsRepository.create({
      ...dto,
      supplier,
    });

    return this.productsRepository.save(product);
  }

  async updateProduct(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let supplier = product.supplier;
    if (dto.supplierId) {
      const foundSupplier = await this.suppliersRepository.findOne({
        where: { id: dto.supplierId },
      });
      if (!foundSupplier) {
        throw new NotFoundException('Supplier not found');
      }
      supplier = foundSupplier;
    }

    Object.assign(product, dto, { supplier });
    return this.productsRepository.save(product);
  }

  async deleteProduct(id: number): Promise<{ message: string }> {
    const product = await this.productsRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productsRepository.remove(product);
    return { message: 'Product deleted successfully' };
  }

  getSuppliers(): Promise<Supplier[]> {
    return this.suppliersRepository.find({ order: { id: 'ASC' } });
  }

  createSupplier(dto: CreateSupplierDto): Promise<Supplier> {
    return this.suppliersRepository.save(this.suppliersRepository.create(dto));
  }

  async updateSupplier(id: number, dto: UpdateSupplierDto): Promise<Supplier> {
    const supplier = await this.suppliersRepository.findOne({ where: { id } });
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    Object.assign(supplier, dto);
    return this.suppliersRepository.save(supplier);
  }

  async deleteSupplier(id: number): Promise<{ message: string }> {
    const supplier = await this.suppliersRepository.findOne({ where: { id } });
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    await this.suppliersRepository.remove(supplier);
    return { message: 'Supplier deleted successfully' };
  }

  async recordSale(dto: CreateSaleDto): Promise<Sale> {
    const product = await this.productsRepository.findOne({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    product.quantity = Math.max(0, product.quantity - dto.quantity);
    await this.productsRepository.save(product);

    return this.salesRepository.save(
      this.salesRepository.create({
        product,
        quantity: dto.quantity,
        totalAmount: Number(product.price) * dto.quantity,
      }),
    );
  }

  async getAnalyticsSummary(): Promise<{
    totalProducts: number;
    totalSuppliers: number;
    totalStockRequests: number;
    totalSales: number;
    totalRevenue: number;
    lowStockProducts: Product[];
  }> {
    const [totalProducts, totalSuppliers, totalStockRequests, sales] =
      await Promise.all([
        this.productsRepository.count(),
        this.suppliersRepository.count(),
        this.stockRequestsRepository.count(),
        this.salesRepository.find(),
      ]);

    const lowStockProducts = await this.productsRepository.find({
      where: {
        quantity: LessThanOrEqual(this.getLowStockThreshold()),
      },
    });

    return {
      totalProducts,
      totalSuppliers,
      totalStockRequests,
      totalSales: sales.reduce((sum, sale) => sum + sale.quantity, 0),
      totalRevenue: sales.reduce(
        (sum, sale) => sum + Number(sale.totalAmount),
        0,
      ),
      lowStockProducts,
    };
  }

  async exportProductsCsv(): Promise<string> {
    const products = await this.productsRepository.find();
    const header = [
      'id',
      'name',
      'sku',
      'category',
      'price',
      'quantity',
      'supplier',
    ].join(',');
    const rows = products.map((product) =>
      [
        product.id,
        `"${product.name}"`,
        product.sku,
        product.category,
        product.price,
        product.quantity,
        `"${product.supplier.name}"`,
      ].join(','),
    );

    return [header, ...rows].join('\n');
  }

  async getAnalyticsPdfBuffer(): Promise<Buffer> {
    const summary = await this.getAnalyticsSummary();
    const document = new PDFDocument({ margin: 40 });
    const chunks: Buffer[] = [];

    return await new Promise<Buffer>((resolve) => {
      document.on('data', (chunk: Buffer) => chunks.push(chunk));
      document.on('end', () => resolve(Buffer.concat(chunks)));

      document.fontSize(18).text('Inventory Analytics Report');
      document.moveDown();
      document.fontSize(12).text(`Total Products: ${summary.totalProducts}`);
      document.text(`Total Suppliers: ${summary.totalSuppliers}`);
      document.text(`Total Stock Requests: ${summary.totalStockRequests}`);
      document.text(`Units Sold: ${summary.totalSales}`);
      document.text(`Revenue: ${summary.totalRevenue.toFixed(2)}`);
      document.moveDown();
      document.text('Low Stock Products:');

      if (summary.lowStockProducts.length === 0) {
        document.text('No low stock products.');
      } else {
        for (const product of summary.lowStockProducts) {
          document.text(`- ${product.name} (${product.quantity} left)`);
        }
      }

      document.end();
    });
  }

  private getLowStockThreshold(): number {
    return Number(this.configService.get('LOW_STOCK_THRESHOLD', 10));
  }

  async logLowStockProducts(): Promise<void> {
    const lowStockProducts = await this.productsRepository.find({
      where: {
        quantity: LessThanOrEqual(this.getLowStockThreshold()),
      },
    });

    if (lowStockProducts.length > 0) {
      this.logger.warn(
        `Low stock alert: ${lowStockProducts
          .map((product) => `${product.name}(${product.quantity})`)
          .join(', ')}`,
      );
    }
  }
}
