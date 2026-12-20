import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { AuthUser } from './auth/jwt.strategy';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'nest-api',
      port: Number(process.env.PORT ?? 4000),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('whoami')
  whoAmI(@Req() req: { user: AuthUser }) {
    return req.user;
  }
}