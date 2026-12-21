import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTransactionSpending1797861733032 implements MigrationInterface {
  name = 'AddTransactionSpending1797861733032';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD "spending" character varying(30) NOT NULL DEFAULT 'counted'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "spending"`);
  }
}
