import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { RestockStatus } from './restock-order.entity';

export class CreateRestockOrderDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  itemId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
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