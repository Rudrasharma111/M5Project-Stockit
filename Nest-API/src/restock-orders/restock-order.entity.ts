import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum RestockStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  ORDERED = 'ORDERED',
  RECEIVED = 'RECEIVED',
}

@Entity({ name: 'restock_orders' })
export class RestockOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Column({ name: 'item_name', type: 'varchar', length: 100 })
  itemName: string;

  @Column({ name: 'requested_qty', type: 'int' })
  requestedQty: number;

  @Column({
    type: 'varchar',
    length: 20,
    default: RestockStatus.REQUESTED,
  })
  status: RestockStatus;

  @Column({ name: 'supplier_name', type: 'varchar', length: 120, nullable: true })
  supplierName: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;

  @Column({ name: 'requested_by', type: 'int' })
  requestedBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}