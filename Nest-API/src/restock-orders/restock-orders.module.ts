import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Item } from '../items/item.entity';
import { StockLedgerEntry } from '../stock-ledger/stock-ledger.entity';
import { RestockOrder } from './restock-order.entity';
import { RestockOrdersController } from './restock-orders.controller';
import { RestockOrdersService } from './restock-orders.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RestockOrder, Item, StockLedgerEntry]),
    AuthModule,
  ],
  controllers: [RestockOrdersController],
  providers: [RestockOrdersService],
  exports: [RestockOrdersService],
})
export class RestockOrdersModule {}