import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  quantity!: number;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount!: number;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  soldAt!: Date;

  @ManyToOne(() => Product, (product) => product.sales, {
    eager: true,
    onDelete: 'CASCADE',
  })
  product!: Product;
}
