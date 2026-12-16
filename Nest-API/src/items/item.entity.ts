import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'items', synchronize: false })
export class Item {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  price: string;

  @Column({ name: 'created_by', type: 'int' })
  createdBy: number;
}