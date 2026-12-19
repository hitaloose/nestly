import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMerchantRule1797687464929 implements MigrationInterface {
  name = 'CreateMerchantRule1797687464929';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "merchant_rule" ("id" uuid NOT NULL, "merchant_key" character varying NOT NULL, "category_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_3e1025a27ce4f068e27ca8d73fb" UNIQUE ("merchant_key"), CONSTRAINT "PK_d802d72de8e9cc6387229059ddf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "merchant_rule" ADD CONSTRAINT "FK_1c7e94516109a168c8e86b7b484" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "merchant_rule" DROP CONSTRAINT "FK_1c7e94516109a168c8e86b7b484"`,
    );
    await queryRunner.query(`DROP TABLE "merchant_rule"`);
  }
}
