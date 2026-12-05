import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { DatabaseProbe } from '../domain/database.probe';

@Injectable()
export class TypeOrmDatabaseProbe implements DatabaseProbe {
  constructor(private readonly dataSource: DataSource) {}

  async isReachable(): Promise<boolean> {
    try {
      await this.dataSource.query<unknown[]>('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }
}
