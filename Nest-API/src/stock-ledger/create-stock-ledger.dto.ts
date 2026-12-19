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
import { StockMovementType } from './stock-ledger.entity';

export class CreateStockLedgerDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  itemId: number;

  @IsEnum(StockMovementType)
  type: StockMovementType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}