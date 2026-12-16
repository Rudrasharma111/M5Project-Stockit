import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { AuthUser } from './auth/jwt.strategy';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'nest-api', port: 4000 };
  }

  @UseGuards(JwtAuthGuard)
  @Get('whoami')
  whoAmI(@Req() req: { user: AuthUser }) {
    return req.user;
  }
}