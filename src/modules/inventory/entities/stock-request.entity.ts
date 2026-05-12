import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity('stock_requests')
export class StockRequest {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  requesterName!: string;

  @Column()
  requesterEmail!: string;

  @Column()
  quantity!: number;

  @Column({ default: 'pending' })
  status!: string;

  @ManyToOne(() => Product, (product) => product.stockRequests, {
    eager: true,
    onDelete: 'CASCADE',
  })
  product!: Product;
}
