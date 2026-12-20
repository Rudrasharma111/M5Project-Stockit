import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import {
  CreateRestockOrderDto,
  UpdateRestockStatusDto,
} from './restock-order.dto';
import { RestockStatus } from './restock-order.entity';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { ParseIntPipe } from '@nestjs/common';
import { RestockOrdersService } from './restock-orders.service';

@Controller('restock-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RestockOrdersController {
  constructor(private readonly restockOrdersService: RestockOrdersService) {}

  @Post()
  @Roles('admin', 'inventory_manager', 'staff')
  create(@Body() dto: CreateRestockOrderDto, @Req() req: { user: AuthUser }) {
    return this.restockOrdersService.create(dto, req.user.userId);
  }

  @Get()
  findAll(
    @Query('status', new ParseEnumPipe(RestockStatus, { optional: true }))
    status?: RestockStatus,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    return this.restockOrdersService.findAll(status, limit);
  }

  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number) {
    return this.restockOrdersService.findOne(id);
  }

  @Patch(':id/status')
  @Roles('admin', 'inventory_manager')
  updateStatus(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateRestockStatusDto,
    @Req() req: { user: AuthUser },
  ) {
    return this.restockOrdersService.updateStatus(id, dto, req.user.userId);
  }

  @Delete(':id')
  @Roles('admin', 'inventory_manager')
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.restockOrdersService.remove(id);
  }
}