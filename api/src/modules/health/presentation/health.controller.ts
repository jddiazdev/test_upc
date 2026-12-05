import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  CheckHealthUseCase,
  type HealthView,
} from '../application/check-health.use-case';
import { Public } from '../../auth/presentation/public.decorator';

@Controller('health')
export class HealthController {
  constructor(private readonly checkHealth: CheckHealthUseCase) {}

  @Public()
  @Get()
  async check(): Promise<HealthView> {
    const health = await this.checkHealth.execute();
    if (health.status !== 'ok') {
      throw new ServiceUnavailableException(health);
    }
    return health;
  }
}
