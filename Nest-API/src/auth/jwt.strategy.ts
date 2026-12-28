import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard, PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DataSource } from 'typeorm';

// Logged-in user, available as req.user
export interface AuthUser {
  userId: number;
  role: string;
}

// Use @UseGuards(JwtAuthGuard) to protect a route
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

// Checks the token, then reads the user's role
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly dataSource: DataSource) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow<string>('SECRET_KEY'),
      algorithms: ['HS256'],
    });
  }

  // Runs only after the token is verified
  async validate(payload: { sub: string; exp?: number }): Promise<AuthUser> {
    // Step 1: the token must have an expiry time (FastAPI always sends one)
    if (!payload.exp) throw new UnauthorizedException('Token has no expiry');

    // Step 2: "sub" is the user id and must be a whole number
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId < 1) {
      throw new UnauthorizedException('Invalid token');
    }

    // Step 3: read the current role from the database, not from the token
    const [user] = await this.dataSource.query('SELECT role FROM users WHERE id = $1', [userId]);

    // Step 4: block deleted and pending users
    if (!user) throw new UnauthorizedException('User no longer exists');
    if (user.role === 'pending') throw new ForbiddenException('Account is pending admin approval');

    return { userId, role: user.role };
  }
}