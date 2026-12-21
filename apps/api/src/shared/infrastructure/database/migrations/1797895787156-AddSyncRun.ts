import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSyncRun1797895787156 implements MigrationInterface {
  name = 'AddSyncRun1797895787156';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "sync_run_transaction" ("sync_run_id" uuid NOT NULL, "transaction_id" uuid NOT NULL, CONSTRAINT "PK_95b3313adf4e5fe7f125b6488db" PRIMARY KEY ("sync_run_id", "transaction_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "sync_run" ("id" uuid NOT NULL, "started_at" TIMESTAMP WITH TIME ZONE NOT NULL, "finished_at" TIMESTAMP WITH TIME ZONE NOT NULL, "updated" integer NOT NULL, CONSTRAINT "PK_ab1387853fd86ea904a21058b01" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "sync_run_transaction" ADD CONSTRAINT "FK_1ee20dfe869e9b81386458b1233" FOREIGN KEY ("sync_run_id") REFERENCES "sync_run"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sync_run_transaction" ADD CONSTRAINT "FK_774d91a7000779e3c8c37201761" FOREIGN KEY ("transaction_id") REFERENCES "transaction"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sync_run_transaction" DROP CONSTRAINT "FK_774d91a7000779e3c8c37201761"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sync_run_transaction" DROP CONSTRAINT "FK_1ee20dfe869e9b81386458b1233"`,
    );
    await queryRunner.query(`DROP TABLE "sync_run"`);
    await queryRunner.query(`DROP TABLE "sync_run_transaction"`);
  }
}
