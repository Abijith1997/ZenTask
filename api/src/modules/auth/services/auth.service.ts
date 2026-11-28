import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Session, User } from '@supabase/supabase-js';
import {
  buildAnonymousSupabaseUser,
  issueAnonymousToken,
  verifyAnonymousToken,
} from '../../../common/tokens/anonymous-token.util.js';
import { SupabaseService } from '../../../database/supabase/supabase.service.js';
import type {
  GoogleSessionDto,
  RefreshTokenDto,
  SignInDto,
  SignUpDto,
  UpsertProfileDto,
} from '../dto/auth.dto.js';

export interface AuthSessionPayload {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
}

@Injectable()
export class AuthService {
  private readonly signingSecret: string;

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly configService: ConfigService,
  ) {
    this.signingSecret = this.configService.getOrThrow<string>(
      'SUPABASE_SECRET_KEY',
    );
  }

  private serializeSession(session: Session | null): AuthSessionPayload | null {
    if (!session) return null;
    return {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
      expires_in: session.expires_in,
    };
  }

  private async fetchUserProfile(userId: string) {
    const { data } = await this.supabaseService
      .getAdminClient()
      .from('Users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    return data ?? null;
  }

  createOrRestoreAnonymousSession(existingToken?: string | null) {
    if (existingToken) {
      const existing = verifyAnonymousToken(existingToken, this.signingSecret);
      if (existing) {
        const user = buildAnonymousSupabaseUser(existing);
        return {
          user,
          session: {
            access_token: existingToken,
            refresh_token: '',
            expires_at: existing.exp,
          },
          profile: null,
          hasProfile: false,
          isAnonymous: true,
          canSync: false,
        };
      }
    }

    const issued = issueAnonymousToken(this.signingSecret);
    const verified = verifyAnonymousToken(issued.token, this.signingSecret)!;
    const user = buildAnonymousSupabaseUser(verified);

    return {
      user,
      session: {
        access_token: issued.token,
        refresh_token: '',
        expires_at: issued.expiresAt,
        expires_in: issued.expiresIn,
      },
      profile: null,
      hasProfile: false,
      isAnonymous: true,
      canSync: false,
    };
  }

  async signIn(dto: SignInDto) {
    const email = dto.email?.trim();
    const password = dto.password;

    if (!email || !password) {
      throw new BadRequestException('Email and password are required');
    }

    const authClient = this.supabaseService.createAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user || !data.session) {
      throw new UnauthorizedException(
        error?.message ?? 'Invalid email or password',
      );
    }

    const profile = await this.fetchUserProfile(data.user.id);

    return {
      user: data.user,
      session: this.serializeSession(data.session),
      profile,
      hasProfile: Boolean(profile),
      isAnonymous: false,
      canSync: true,
    };
  }

  async signUp(dto: SignUpDto) {
    const email = dto.email?.trim();
    const password = dto.password;

    if (!email || !password) {
      throw new BadRequestException('Email and password are required');
    }

    const authClient = this.supabaseService.createAuthClient();
    const { data, error } = await authClient.auth.signUp({
      email,
      password,
      options: {
        data: dto.displayName ? { full_name: dto.displayName.trim() } : {},
        ...(dto.redirectTo ? { emailRedirectTo: dto.redirectTo } : {}),
      },
    });

    if (error) {
      throw new BadRequestException(error.message);
    }

    return {
      user: data.user,
      session: this.serializeSession(data.session),
      requiresEmailConfirmation: !data.session,
      isAnonymous: false,
      canSync: Boolean(data.session),
    };
  }

  async getGoogleOAuthUrl(redirectTo?: string): Promise<{ url: string }> {
    const authClient = this.supabaseService.createAuthClient();
    const { data, error } = await authClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        skipBrowserRedirect: true,
        ...(redirectTo ? { redirectTo } : {}),
      },
    });

    if (error || !data.url) {
      throw new BadRequestException(
        error?.message ?? 'Unable to generate Google sign-in URL',
      );
    }

    return { url: data.url };
  }

  async verifyGoogleSession(dto: GoogleSessionDto) {
    if (!dto.accessToken) {
      throw new BadRequestException('Access token is required');
    }

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .auth.getUser(dto.accessToken);

    if (error || !data.user) {
      throw new UnauthorizedException(
        error?.message ?? 'Unable to verify Google OAuth session',
      );
    }

    const profile = await this.fetchUserProfile(data.user.id);

    return {
      user: data.user,
      session: {
        access_token: dto.accessToken,
        refresh_token: dto.refreshToken ?? '',
      },
      profile,
      hasProfile: Boolean(profile),
      isAnonymous: false,
      canSync: true,
    };
  }

  async refreshSession(dto: RefreshTokenDto) {
    if (!dto.refreshToken) {
      throw new BadRequestException('Refresh token is required');
    }

    const authClient = this.supabaseService.createAuthClient();
    const { data, error } = await authClient.auth.refreshSession({
      refresh_token: dto.refreshToken,
    });

    if (error || !data.session || !data.user) {
      throw new UnauthorizedException(
        error?.message ?? 'Session expired, please sign in again',
      );
    }

    const profile = await this.fetchUserProfile(data.user.id);

    return {
      user: data.user,
      session: this.serializeSession(data.session),
      profile,
      hasProfile: Boolean(profile),
      isAnonymous: false,
      canSync: true,
    };
  }

  async signOut(accessToken: string, isAnonymous = false) {
    if (isAnonymous) {
      return { signedOut: true };
    }

    const { error } = await this.supabaseService
      .getAdminClient()
      .auth.admin.signOut(accessToken);

    if (error) {
      return { signedOut: true, warning: error.message };
    }

    return { signedOut: true };
  }

  async getCurrentUser(user: User) {
    if (user.is_anonymous) {
      return {
        user,
        profile: null,
        hasProfile: false,
        isAnonymous: true,
        canSync: false,
      };
    }

    const profile = await this.fetchUserProfile(user.id);
    return {
      user,
      profile,
      hasProfile: Boolean(profile),
      isAnonymous: false,
      canSync: true,
    };
  }

  async upsertProfile(user: User, dto: UpsertProfileDto) {
    if (user.is_anonymous) {
      throw new ForbiddenException(
        'Anonymous sessions are device-local and cannot sync cloud profiles',
      );
    }

    if (
      !dto.firstName?.trim() ||
      !dto.lastName?.trim() ||
      !dto.displayName?.trim()
    ) {
      throw new BadRequestException(
        'First name, last name, and display name are required',
      );
    }

    const admin = this.supabaseService.getAdminClient();
    let profilePicUrl: string | null = null;

    if (dto.profilePicBase64) {
      const base64Clean = dto.profilePicBase64.replace(
        /^data:[^;]+;base64,/,
        '',
      );
      const buffer = Buffer.from(base64Clean, 'base64');
      const safeName = (dto.profilePicName ?? 'avatar.png').replace(
        /[^a-zA-Z0-9._-]/g,
        '_',
      );
      const fileName = `${user.id}-${Date.now()}-${safeName}`;

      const { error: uploadError } = await admin.storage
        .from('profilepicture')
        .upload(fileName, buffer, {
          contentType: dto.profilePicMimeType ?? 'image/png',
          upsert: true,
        });

      if (!uploadError) {
        const { data: urlData } = admin.storage
          .from('profilepicture')
          .getPublicUrl(fileName);
        profilePicUrl = urlData.publicUrl;
      }
    }

    const record = {
      id: user.id,
      email: user.email,
      Phone: dto.phone?.trim() ?? '',
      created_at: new Date().toISOString(),
      F_Name: dto.firstName.trim(),
      L_Name: dto.lastName.trim(),
      Display_name: dto.displayName.trim(),
      ...(profilePicUrl ? { profile_pic: profilePicUrl } : {}),
    };

    const { data, error } = await admin
      .from('Users')
      .upsert(record, { onConflict: 'id' })
      .select()
      .single();

    if (error) {
      throw new BadRequestException(error.message);
    }

    return {
      profile: data,
    };
  }
}
