import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSyncTables1797604492217 implements MigrationInterface {
  name = 'CreateSyncTables1797604492217';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "pluggy_connection" ("item_id" character varying NOT NULL, "institution" character varying NOT NULL, "status" character varying(20) NOT NULL, "consent_expires_at" TIMESTAMP WITH TIME ZONE, "last_synced_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_f6db4f1a8cb4c24a016ebc33690" PRIMARY KEY ("item_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "sync_schedule" ("id" smallint NOT NULL, "time" character(5) NOT NULL, CONSTRAINT "PK_7ab7d9c7a37c3073de0bf761b39" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "sync_schedule"`);
    await queryRunner.query(`DROP TABLE "pluggy_connection"`);
  }
}
