import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { User } from '@supabase/supabase-js';
import type { Request } from 'express';
import { SupabaseService } from '../../database/supabase/supabase.service.js';
import {
  ANON_COOKIE_NAME,
  buildAnonymousSupabaseUser,
  extractCookieValue,
  verifyAnonymousToken,
} from '../tokens/anonymous-token.util.js';

export interface AuthenticatedRequest extends Request {
  user: User;
  accessToken: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly signingSecret: string;

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly configService: ConfigService,
  ) {
    this.signingSecret = this.configService.getOrThrow<string>(
      'SUPABASE_SECRET_KEY',
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;
    const cookieToken = extractCookieValue(
      request.headers.cookie,
      ANON_COOKIE_NAME,
    );

    const token = bearerToken || cookieToken;
    if (!token) {
      throw new UnauthorizedException('Missing or invalid authorization token');
    }

    // 1. Check if this is a backend-assigned device-local anonymous token
    const anonPayload = verifyAnonymousToken(token, this.signingSecret);
    if (anonPayload) {
      request.user = buildAnonymousSupabaseUser(anonPayload);
      request.accessToken = token;
      return true;
    }

    // 2. Otherwise validate against Supabase Auth for cloud-synced users
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .auth.getUser(token);

    if (error || !data.user) {
      throw new UnauthorizedException(
        error?.message ?? 'Invalid or expired session',
      );
    }

    request.user = data.user;
    request.accessToken = token;
    return true;
  }
}
