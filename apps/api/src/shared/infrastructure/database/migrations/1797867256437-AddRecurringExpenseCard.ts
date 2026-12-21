import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRecurringExpenseCard1797867256437 implements MigrationInterface {
  name = 'AddRecurringExpenseCard1797867256437';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "recurring_expense" ADD "card_account_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "recurring_expense" ADD "charge_merchant_name" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "recurring_expense" ADD CONSTRAINT "FK_0318fc185f489cf3f94882c6b86" FOREIGN KEY ("card_account_id") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "recurring_expense" DROP CONSTRAINT "FK_0318fc185f489cf3f94882c6b86"`,
    );
    await queryRunner.query(`ALTER TABLE "recurring_expense" DROP COLUMN "charge_merchant_name"`);
    await queryRunner.query(`ALTER TABLE "recurring_expense" DROP COLUMN "card_account_id"`);
  }
}
