import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitStockitSchema1797658466612 implements MigrationInterface {
  name = 'InitStockitSchema1797658466612';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const itemsTable = await queryRunner.query(
      `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'items'`,
    );
    if (!itemsTable.length) {
      throw new Error(
        'Missing "items" table. Run FastAPI Alembic migrations first before running NestJS migrations.',
      );
    }

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "stock_ledger" (
        "id" SERIAL PRIMARY KEY,
        "item_id" INTEGER NOT NULL,
        "item_name" VARCHAR(100) NOT NULL,
        "type" VARCHAR(10) NOT NULL,
        "quantity" INTEGER NOT NULL,
        "note" VARCHAR(255),
        "performed_by" INTEGER NOT NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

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
      CREATE INDEX IF NOT EXISTS "idx_stock_ledger_item_id" ON "stock_ledger" ("item_id");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_restock_orders_item_id" ON "restock_orders" ("item_id");
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_stock_ledger_type') THEN
          ALTER TABLE "stock_ledger"
            ADD CONSTRAINT "chk_stock_ledger_type" CHECK ("type" IN ('IN', 'OUT'));
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_stock_ledger_quantity') THEN
          ALTER TABLE "stock_ledger"
            ADD CONSTRAINT "chk_stock_ledger_quantity" CHECK ("quantity" > 0);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_restock_orders_qty') THEN
          ALTER TABLE "restock_orders"
            ADD CONSTRAINT "chk_restock_orders_qty" CHECK ("requested_qty" > 0 AND "requested_qty" <= 10000);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_restock_orders_status') THEN
          ALTER TABLE "restock_orders"
            ADD CONSTRAINT "chk_restock_orders_status" CHECK ("status" IN ('REQUESTED', 'APPROVED', 'ORDERED', 'RECEIVED'));
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_stock_ledger_item') THEN
          ALTER TABLE "stock_ledger"
            ADD CONSTRAINT "fk_stock_ledger_item"
            FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_restock_orders_item') THEN
          ALTER TABLE "restock_orders"
            ADD CONSTRAINT "fk_restock_orders_item"
            FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_items_quantity_non_negative') THEN
          ALTER TABLE "items"
            ADD CONSTRAINT "chk_items_quantity_non_negative" CHECK ("quantity" >= 0);
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "items" DROP CONSTRAINT IF EXISTS "chk_items_quantity_non_negative";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "restock_orders";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "stock_ledger";`);
  }
}