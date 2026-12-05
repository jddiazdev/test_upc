import { Global, Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { CLOCK } from './domain/clock';
import { SystemClock } from './infrastructure/system-clock';
import { DomainErrorFilter } from './presentation/domain-error.filter';
import { createValidationPipe } from './presentation/validation-pipe.factory';

@Global()
@Module({
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: APP_FILTER, useClass: DomainErrorFilter },
    { provide: APP_PIPE, useFactory: createValidationPipe },
  ],
  exports: [CLOCK],
})
export class SharedModule {}
