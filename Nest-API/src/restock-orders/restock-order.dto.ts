import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { RestockStatus } from './restock-order.entity';

export class CreateRestockOrderDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  requestedQty: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  supplierName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}

export class UpdateRestockStatusDto {
  @IsEnum(RestockStatus)
  status: RestockStatus;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}