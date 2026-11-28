import { Controller, Get } from '@nestjs/common';
import { HealthService } from '../services/health.service.js';

@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  getHello(): string {
    return this.healthService.getHello();
  }

  @Get('health')
  async getHealth() {
    return this.healthService.getHealthStatus();
  }
}
