import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DataSource } from 'typeorm';

export interface JwtPayload {
  exp?: number;
  sub: string;
  role: string;
}

export interface AuthUser {
  userId: number;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {
    const secret = configService.get<string>('SECRET_KEY');
    if (!secret) {
      throw new Error('SECRET_KEY is missing in Nest-API/.env');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
      algorithms: ['HS256'],
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    const userId = Number(payload?.sub);
    if (!Number.isInteger(userId) || userId <= 0 || !payload?.role) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const rows: Array<{ role: string }> = await this.dataSource.query(
      'SELECT role FROM users WHERE id = $1 LIMIT 1',
      [userId],
    );

    if (!rows.length) {
      throw new UnauthorizedException('User no longer exists');
    }

    const currentRole = rows[0].role;
    if (currentRole === 'pending') {
      throw new ForbiddenException('Account is pending admin approval');
    }

    return { userId, role: currentRole };
  }
}