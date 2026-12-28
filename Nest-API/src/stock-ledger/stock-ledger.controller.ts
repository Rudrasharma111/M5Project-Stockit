import { BadRequestException, Body, Controller, Get, ParseIntPipe, PipeTransform, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthUser, JwtAuthGuard } from '../auth/jwt.strategy';
import { CreateStockLedgerDto } from './create-stock-ledger.dto';
import { StockLedgerService } from './stock-ledger.service';

// itemId is optional; blank/undefined is ignored, otherwise must be a valid positive int4 id
class ParseIdPipe implements PipeTransform {
  transform(value?: string) {
    if (value === undefined || value.trim() === '') return undefined;
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
      throw new BadRequestException('Invalid id');
    }
    return id;
  }
}
@UseGuards(JwtAuthGuard) // verifies token and loads live role from DB; pending users are already blocked
@Controller('stock-ledger')
export class StockLedgerController {
  constructor(private readonly service: StockLedgerService) {}

  // Sell an item (admin, inventory manager and staff)
  @Post()
  create(@Body() dto: CreateStockLedgerDto, @Req() req: { user: AuthUser }) {
    return this.service.recordMovement(dto, req.user.userId); // user id comes from the token
  }

  // History
  @Get()
  findAll(@Req() req: { user: AuthUser }, @Query('itemId', new ParseIntPipe({ optional: true })) itemId?: number) {
    return this.service.findAll(req.user, itemId);
  }}