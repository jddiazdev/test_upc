import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1764000000000 implements MigrationInterface {
  name = 'InitialSchema1764000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE categories (
        id SERIAL PRIMARY KEY,
        code VARCHAR(32) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT uq_categories_code UNIQUE (code)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE subcategories (
        id SERIAL PRIMARY KEY,
        code VARCHAR(32) NOT NULL,
        category_id INTEGER NOT NULL,
        CONSTRAINT fk_subcategories_category FOREIGN KEY (category_id)
          REFERENCES categories (id) ON DELETE RESTRICT,
        CONSTRAINT uq_subcategories_category_code UNIQUE (category_id, code)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE products (
        id SERIAL PRIMARY KEY,
        source_id INTEGER,
        upc_code CHAR(12) NOT NULL,
        upc_description TEXT NOT NULL,
        subcategory_id INTEGER NOT NULL,
        date_added TIMESTAMPTZ(0) NOT NULL,
        updated_date TIMESTAMPTZ(0) NOT NULL,
        added_by VARCHAR(120) NOT NULL,
        modified_by VARCHAR(120) NOT NULL,
        CONSTRAINT uq_products_upc_code UNIQUE (upc_code),
        CONSTRAINT ck_products_upc_code CHECK (upc_code ~ '^[0-9]{12}$'),
        CONSTRAINT fk_products_subcategory FOREIGN KEY (subcategory_id)
          REFERENCES subcategories (id) ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(
      `CREATE INDEX ix_products_subcategory_id ON products (subcategory_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX ix_products_updated_date ON products (updated_date DESC, id DESC)`,
    );
    await queryRunner.query(
      `CREATE TYPE user_role AS ENUM ('admin', 'manager')`,
    );
    await queryRunner.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(120) NOT NULL,
        password_hash VARCHAR(100) NOT NULL,
        role user_role NOT NULL,
        CONSTRAINT uq_users_username UNIQUE (username)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE users`);
    await queryRunner.query(`DROP TYPE user_role`);
    await queryRunner.query(`DROP TABLE products`);
    await queryRunner.query(`DROP TABLE subcategories`);
    await queryRunner.query(`DROP TABLE categories`);
  }
}
