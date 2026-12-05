import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { ORM_ENTITIES } from './orm-entities';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('La variable de entorno DATABASE_URL es obligatoria.');
}

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: ORM_ENTITIES,
  migrations: [join(__dirname, 'migrations', '*.js')],
  synchronize: false,
});
