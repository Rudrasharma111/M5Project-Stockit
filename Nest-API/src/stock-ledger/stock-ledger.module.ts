import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Item } from '../items/item.entity';
import { StockLedgerController } from './stock-ledger.controller';
import { StockLedgerEntry } from './stock-ledger.entity';
import { StockLedgerService } from './stock-ledger.service';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([StockLedgerEntry, Item])],
  controllers: [StockLedgerController],
  providers: [StockLedgerService],
})
export class StockLedgerModule {}