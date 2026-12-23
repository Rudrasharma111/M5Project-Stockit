import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropRestockOrders1797658466613 implements MigrationInterface {
  name = 'DropRestockOrders1797658466613';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_restock_orders_item_id";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "restock_orders";`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "restock_orders" (
        "id" SERIAL PRIMARY KEY,
        "item_id" INTEGER NOT NULL,
        "item_name" VARCHAR(100) NOT NULL,
        "requested_qty" INTEGER NOT NULL,
        "status" VARCHAR(20) NOT NULL DEFAULT 'REQUESTED',
        "supplier_name" VARCHAR(120),
        "note" VARCHAR(255),
        "requested_by" INTEGER NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_restock_orders_item_id" ON "restock_orders" ("item_id");
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_restock_orders_qty') THEN
          ALTER TABLE "restock_orders"
            ADD CONSTRAINT "chk_restock_orders_qty" CHECK ("requested_qty" > 0 AND "requested_qty" <= 10000);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_restock_orders_status') THEN
          ALTER TABLE "restock_orders"
            ADD CONSTRAINT "chk_restock_orders_status" CHECK ("status" IN ('REQUESTED', 'APPROVED', 'ORDERED', 'RECEIVED'));
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_restock_orders_item') THEN
          ALTER TABLE "restock_orders"
            ADD CONSTRAINT "fk_restock_orders_item"
            FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE RESTRICT;
        END IF;
      END $$;
    `);
  }
}
