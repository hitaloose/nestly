import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTransactionBankDetails1797868800000 implements MigrationInterface {
  name = 'AddTransactionBankDetails1797868800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" ADD "bank_details" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "bank_details"`);
  }
}
