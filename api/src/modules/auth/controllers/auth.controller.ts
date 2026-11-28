import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { User } from '@supabase/supabase-js';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import {
  type AuthenticatedRequest,
  AuthGuard,
} from '../../../common/guards/auth.guard.js';
import {
  ANON_COOKIE_NAME,
  extractCookieValue,
} from '../../../common/tokens/anonymous-token.util.js';
import type {
  GoogleSessionDto,
  RefreshTokenDto,
  SignInDto,
  SignUpDto,
  UpsertProfileDto,
} from '../dto/auth.dto.js';
import { AuthService } from '../services/auth.service.js';

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('anonymous')
  @HttpCode(HttpStatus.OK)
  createAnonymousSession(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;
    const cookieToken = extractCookieValue(
      req.headers.cookie,
      ANON_COOKIE_NAME,
    );

    const sessionData = this.authService.createOrRestoreAnonymousSession(
      bearerToken || cookieToken,
    );

    res.cookie(ANON_COOKIE_NAME, sessionData.session.access_token, {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: ONE_YEAR_MS,
      path: '/',
    });

    return sessionData;
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signIn(
    @Body() dto: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signIn(dto);
    if (result.session?.access_token) {
      res.cookie(ANON_COOKIE_NAME, result.session.access_token, {
        httpOnly: false,
        sameSite: 'lax',
        maxAge: ONE_YEAR_MS,
        path: '/',
      });
    }
    return result;
  }

  @Post('signup')
  async signUp(@Body() dto: SignUpDto) {
    return this.authService.signUp(dto);
  }

  @Get('google')
  async redirectToGoogle(
    @Query('redirectTo') redirectTo: string | undefined,
    @Res() res: Response,
  ) {
    const { url } = await this.authService.getGoogleOAuthUrl(redirectTo);
    return res.redirect(url);
  }

  @Get('google/url')
  async getGoogleUrl(@Query('redirectTo') redirectTo?: string) {
    return this.authService.getGoogleOAuthUrl(redirectTo);
  }

  @Post('google/session')
  @HttpCode(HttpStatus.OK)
  async verifyGoogleSession(
    @Body() dto: GoogleSessionDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.verifyGoogleSession(dto);
    res.cookie(ANON_COOKIE_NAME, result.session.access_token, {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: ONE_YEAR_MS,
      path: '/',
    });
    return result;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshSession(dto);
  }

  @Post('signout')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async signOut(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.clearCookie(ANON_COOKIE_NAME, { path: '/' });
    return this.authService.signOut(
      req.accessToken,
      Boolean(req.user?.is_anonymous),
    );
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMe(@CurrentUser() user: User) {
    return this.authService.getCurrentUser(user);
  }

  @Post('profile')
  @UseGuards(AuthGuard)
  async upsertProfile(
    @CurrentUser() user: User,
    @Body() dto: UpsertProfileDto,
  ) {
    return this.authService.upsertProfile(user, dto);
  }
}
