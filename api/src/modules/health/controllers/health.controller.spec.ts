import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller.js';
import { HealthService } from '../services/health.service.js';
import { SupabaseService } from '../../../database/supabase/supabase.service.js';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        HealthService,
        {
          provide: SupabaseService,
          useValue: {
            checkConnection: async () => ({ connected: true }),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should return "Hello World!"', () => {
    expect(controller.getHello()).toBe('Hello World!');
  });

  it('should report Supabase health status', async () => {
    await expect(controller.getHealth()).resolves.toEqual({
      status: 'ok',
      supabase: { connected: true },
    });
  });
});
