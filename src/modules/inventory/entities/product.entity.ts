import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Sale } from './sale.entity';
import { StockRequest } from './stock-request.entity';
import { Supplier } from './supplier.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  sku!: string;

  @Column()
  category!: string;

  @Column('text')
  description!: string;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  price!: number;

  @Column({ default: 0 })
  quantity!: number;

  @Column({ nullable: true })
  imageUrl!: string;

  @ManyToOne(() => Supplier, (supplier) => supplier.products, {
    eager: true,
    nullable: false,
    onDelete: 'CASCADE',
  })
  supplier!: Supplier;

  @OneToMany(() => StockRequest, (stockRequest) => stockRequest.product)
  stockRequests!: StockRequest[];

  @OneToMany(() => Sale, (sale) => sale.product)
  sales!: Sale[];
}
