import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SubcategoryOrmEntity } from '../../catalog/infrastructure/subcategory.orm-entity';

@Entity({ name: 'products' })
export class ProductOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'source_id', type: 'int', nullable: true })
  sourceId: number | null;

  @Column({ name: 'upc_code', type: 'char', length: 12, unique: true })
  upcCode: string;

  @Column({ name: 'upc_description', type: 'text' })
  upcDescription: string;

  @Column({ name: 'subcategory_id', type: 'int' })
  subcategoryId: number;

  @ManyToOne(() => SubcategoryOrmEntity, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'subcategory_id' })
  subcategory: SubcategoryOrmEntity;

  @Column({ name: 'date_added', type: 'timestamptz', precision: 0 })
  dateAdded: Date;

  @Column({ name: 'updated_date', type: 'timestamptz', precision: 0 })
  updatedDate: Date;

  @Column({ name: 'added_by', type: 'varchar', length: 120 })
  addedBy: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 120 })
  modifiedBy: string;
}
