import { Module } from '@nestjs/common';
import { CheckHealthUseCase } from './application/check-health.use-case';
import { DATABASE_PROBE } from './domain/database.probe';
import { TypeOrmDatabaseProbe } from './infrastructure/typeorm-database.probe';
import { HealthController } from './presentation/health.controller';

@Module({
  controllers: [HealthController],
  providers: [
    CheckHealthUseCase,
    { provide: DATABASE_PROBE, useClass: TypeOrmDatabaseProbe },
  ],
})
export class HealthModule {}
