import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInstallmentPurchaseDate1797861220110 implements MigrationInterface {
  name = 'AddInstallmentPurchaseDate1797861220110';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "installment_plan" DROP CONSTRAINT "UQ_3922fef3255408496dfc9936807"`,
    );
    await queryRunner.query(`ALTER TABLE "transaction" ADD "installment_purchased_on" date`);
    await queryRunner.query(`ALTER TABLE "installment_plan" ADD "purchased_on" date`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_installment_plan_first_month" ON "installment_plan"  ("account_id", "merchant_key", "total_installments", "amount_cents", "first_month") WHERE "purchased_on" IS NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_installment_plan_purchase" ON "installment_plan"  ("account_id", "merchant_key", "total_installments", "purchased_on") WHERE "purchased_on" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_installment_plan_purchase"`);
    await queryRunner.query(`DROP INDEX "public"."UQ_installment_plan_first_month"`);
    await queryRunner.query(`ALTER TABLE "installment_plan" DROP COLUMN "purchased_on"`);
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "installment_purchased_on"`);
    await queryRunner.query(
      `ALTER TABLE "installment_plan" ADD CONSTRAINT "UQ_3922fef3255408496dfc9936807" UNIQUE ("account_id", "amount_cents", "first_month", "merchant_key", "total_installments")`,
    );
  }
}
