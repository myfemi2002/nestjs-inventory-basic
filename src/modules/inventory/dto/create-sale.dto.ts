import { IsInt, IsPositive } from 'class-validator';

export class CreateSaleDto {
  @IsInt()
  productId!: number;

  @IsInt()
  @IsPositive()
  quantity!: number;
}
