import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import type { PublicUser } from '../users/user.schema';
import { AUTH_COOKIE, cookieOptions } from './auth.constants';
import { LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private setSession(res: Response, token: string) {
    res.cookie(AUTH_COOKIE, token, cookieOptions(this.config.get('JWT_EXPIRES_IN', '7d')));
  }

  /** POST /api/auth/register → { user } and sets the session cookie */
  @Post('register')
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.auth.register(dto);
    this.setSession(res, token);
    return { user };
  }

  /** POST /api/auth/login → { user } and sets the session cookie */
  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.auth.login(dto);
    this.setSession(res, token);
    return { user };
  }

  /** POST /api/auth/logout → clears the session cookie */
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    const { maxAge: _ignored, ...opts } = cookieOptions('1m');
    res.clearCookie(AUTH_COOKIE, opts);
  }

  /** GET /api/auth/me → { user } for the current session (401 if signed out) */
  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@CurrentUser() user: PublicUser) {
    return { user };
  }
}
