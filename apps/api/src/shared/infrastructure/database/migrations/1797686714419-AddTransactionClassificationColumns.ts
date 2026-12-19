import { MigrationInterface, QueryRunner } from 'typeorm';
import { toMerchantKey } from '../../../domain/merchant-key';

interface StoredDisplayName {
  id: string;
  merchant_name: string | null;
  description: string;
}

export class AddTransactionClassificationColumns1797686714419 implements MigrationInterface {
  name = 'AddTransactionClassificationColumns1797686714419';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" ADD "merchant_key" character varying`);
    await backfillMerchantKeys(queryRunner);
    await queryRunner.query(`ALTER TABLE "transaction" ALTER COLUMN "merchant_key" SET NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD "suggested_category_ids" uuid array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7ea13ee4739c6d80f7677c8760" ON "transaction" ("merchant_key") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_7ea13ee4739c6d80f7677c8760"`);
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "suggested_category_ids"`);
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "merchant_key"`);
  }
}

// The key is computed in TypeScript, so existing rows get the same value new ones will.
async function backfillMerchantKeys(queryRunner: QueryRunner): Promise<void> {
  const rows: StoredDisplayName[] = await queryRunner.query(
    `SELECT "id", "merchant_name", "description" FROM "transaction"`,
  );
  for (const row of rows) {
    await queryRunner.query(`UPDATE "transaction" SET "merchant_key" = $1 WHERE "id" = $2`, [
      toMerchantKey(row.merchant_name ?? row.description),
      row.id,
    ]);
  }
}
