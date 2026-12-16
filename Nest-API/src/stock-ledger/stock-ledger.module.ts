import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Item } from '../items/item.entity';
import { StockLedgerController } from './stock-ledger.controller';
import { StockLedgerEntry } from './stock-ledger.entity';
import { StockLedgerService } from './stock-ledger.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([StockLedgerEntry, Item]),
    AuthModule,
  ],
  controllers: [StockLedgerController],
  providers: [StockLedgerService],
  exports: [StockLedgerService],
})
export class StockLedgerModule {}