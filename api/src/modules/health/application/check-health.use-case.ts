import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../../../shared/domain/clock';
import { formatUtc } from '../../../shared/domain/utc-date';
import { DATABASE_PROBE, type DatabaseProbe } from '../domain/database.probe';

export interface HealthView {
  readonly status: 'ok' | 'degraded';
  readonly api: 'up';
  readonly database: 'up' | 'down';
  readonly checkedAt: string;
}

@Injectable()
export class CheckHealthUseCase {
  constructor(
    @Inject(DATABASE_PROBE) private readonly database: DatabaseProbe,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(): Promise<HealthView> {
    const reachable = await this.database.isReachable();
    return {
      status: reachable ? 'ok' : 'degraded',
      api: 'up',
      database: reachable ? 'up' : 'down',
      checkedAt: formatUtc(this.clock.now()),
    };
  }
}
