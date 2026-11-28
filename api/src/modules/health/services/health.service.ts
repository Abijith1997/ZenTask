import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../../../database/supabase/supabase.service.js';

@Injectable()
export class HealthService {
  constructor(private readonly supabaseService: SupabaseService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getHealthStatus() {
    const supabase = await this.supabaseService.checkConnection();
    return {
      status: supabase.connected ? 'ok' : 'degraded',
      supabase,
    };
  }
}
