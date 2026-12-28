import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';

// Registers the token checker
@Module({
  imports: [PassportModule],
  providers: [JwtStrategy],
})
export class AuthModule {}