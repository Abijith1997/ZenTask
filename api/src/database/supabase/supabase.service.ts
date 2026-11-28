import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private readonly adminClient: SupabaseClient;
  private readonly anonClient: SupabaseClient;
  private readonly supabaseUrl: string;
  private readonly supabaseAnonKey: string;

  constructor(private readonly configService: ConfigService) {
    this.supabaseUrl = this.configService.getOrThrow<string>('SUPABASE_URL');
    this.supabaseAnonKey =
      this.configService.getOrThrow<string>('SUPABASE_ANON_KEY');
    const secretKey = this.configService.getOrThrow<string>(
      'SUPABASE_SECRET_KEY',
    );

    this.adminClient = createClient(this.supabaseUrl, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    this.anonClient = createClient(this.supabaseUrl, this.supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
  }

  async onModuleInit(): Promise<void> {
    const status = await this.checkConnection();
    if (status.connected) {
      this.logger.log('Supabase backend connection verified');
    } else {
      this.logger.warn(`Supabase connection check failed: ${status.error}`);
    }
  }

  /**
   * Server-side admin client (uses SUPABASE_SECRET_KEY, bypasses RLS).
   */
  getAdminClient(): SupabaseClient {
    return this.adminClient;
  }

  /**
   * Creates an isolated stateless client for per-request auth operations
   * (signInWithPassword, signUp, refreshSession, signInWithOAuth)
   * so user sessions never leak across concurrent requests.
   */
  createAuthClient(): SupabaseClient {
    return createClient(this.supabaseUrl, this.supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
  }

  /**
   * Public/RLS-aware client, optionally scoped to a user's Bearer JWT.
   */
  getClient(accessToken?: string): SupabaseClient {
    if (!accessToken) {
      return this.anonClient;
    }

    return createClient(this.supabaseUrl, this.supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });
  }

  async checkConnection(): Promise<{ connected: boolean; error?: string }> {
    const { error } = await this.adminClient
      .from('Users')
      .select('id', { head: true, count: 'exact' });

    if (error) {
      return { connected: false, error: error.message };
    }
    return { connected: true };
  }
}
