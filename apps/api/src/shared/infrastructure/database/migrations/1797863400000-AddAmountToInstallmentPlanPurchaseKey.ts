import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAmountToInstallmentPlanPurchaseKey1797863400000 implements MigrationInterface {
  name = 'AddAmountToInstallmentPlanPurchaseKey1797863400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_installment_plan_purchase"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_installment_plan_purchase" ON "installment_plan"  ("account_id", "merchant_key", "total_installments", "amount_cents", "purchased_on") WHERE "purchased_on" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_installment_plan_purchase"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_installment_plan_purchase" ON "installment_plan"  ("account_id", "merchant_key", "total_installments", "purchased_on") WHERE "purchased_on" IS NOT NULL`,
    );
  }
}
