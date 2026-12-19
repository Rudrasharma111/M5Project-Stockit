import {
  Body,
  Controller,
  Get,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateStockLedgerDto } from './create-stock-ledger.dto';
import { StockLedgerService } from './stock-ledger.service';

@Controller('stock-ledger')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockLedgerController {
  constructor(private readonly stockLedgerService: StockLedgerService) {}

  @Post()
  @Roles('admin', 'inventory_manager', 'staff')
  create(
    @Body() dto: CreateStockLedgerDto,
    @Req() req: { user: AuthUser },
  ) {
    return this.stockLedgerService.recordMovement(dto, req.user.userId);
  }

  @Get()
  findAll(
    @Query('itemId', new ParseIntPipe({ optional: true })) itemId?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.stockLedgerService.findAll(itemId, limit);
  }
}