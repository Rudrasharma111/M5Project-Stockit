import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum StockMovementType {
  IN = 'IN',
  OUT = 'OUT',
}

@Entity({ name: 'stock_ledger' })
export class StockLedgerEntry {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'item_id', type: 'int' })
  itemId: number;

  @Column({ name: 'item_name', type: 'varchar', length: 100 })
  itemName: string;

  @Column({ type: 'varchar', length: 10 })
  type: StockMovementType;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;

  @Column({ name: 'performed_by', type: 'int' })
  performedBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}