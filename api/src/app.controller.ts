import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { SupabaseService } from './supabase/supabase.service.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly supabaseService: SupabaseService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async getHealth() {
    const supabase = await this.supabaseService.checkConnection();
    return {
      status: supabase.connected ? 'ok' : 'degraded',
      supabase,
    };
  }
}
