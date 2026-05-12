import { IsEmail, IsInt, IsPositive, IsString } from 'class-validator';

export class CreateStockRequestDto {
  @IsInt()
  productId!: number;

  @IsString()
  requesterName!: string;

  @IsEmail()
  requesterEmail!: string;

  @IsInt()
  @IsPositive()
  quantity!: number;
}
