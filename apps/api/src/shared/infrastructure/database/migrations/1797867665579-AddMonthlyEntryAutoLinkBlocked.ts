import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMonthlyEntryAutoLinkBlocked1797867665579 implements MigrationInterface {
  name = 'AddMonthlyEntryAutoLinkBlocked1797867665579';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" ADD "auto_link_blocked" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "monthly_entry" DROP COLUMN "auto_link_blocked"`);
  }
}
