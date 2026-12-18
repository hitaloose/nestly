import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCategory1797599410889 implements MigrationInterface {
  name = 'CreateCategory1797599410889';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "category" ("id" uuid NOT NULL, "name" character varying(40) NOT NULL, "normalized_name" character varying(40) NOT NULL, "color" character(7) NOT NULL, "archived_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_9e8d7873f584ed36111d2d95c6d" UNIQUE ("normalized_name"), CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "category"`);
  }
}
