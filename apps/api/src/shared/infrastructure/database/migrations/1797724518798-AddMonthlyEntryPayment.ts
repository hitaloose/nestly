import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMonthlyEntryPayment1797724518798 implements MigrationInterface {
  name = 'AddMonthlyEntryPayment1797724518798';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "monthly_entry" ADD "paid_by_transaction_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" ADD CONSTRAINT "UQ_442c9b75c19dbb706fffcf01a45" UNIQUE ("paid_by_transaction_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" ADD CONSTRAINT "FK_442c9b75c19dbb706fffcf01a45" FOREIGN KEY ("paid_by_transaction_id") REFERENCES "transaction"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" DROP CONSTRAINT "FK_442c9b75c19dbb706fffcf01a45"`,
    );
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" DROP CONSTRAINT "UQ_442c9b75c19dbb706fffcf01a45"`,
    );
    await queryRunner.query(`ALTER TABLE "monthly_entry" DROP COLUMN "paid_by_transaction_id"`);
  }
}
