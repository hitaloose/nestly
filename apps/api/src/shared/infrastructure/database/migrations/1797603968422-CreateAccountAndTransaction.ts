import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAccountAndTransaction1797603968422 implements MigrationInterface {
  name = 'CreateAccountAndTransaction1797603968422';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "account" ("id" uuid NOT NULL, "pluggy_account_id" character varying NOT NULL, "institution" character varying NOT NULL, "kind" character varying(20) NOT NULL, "name" character varying NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_2247c764161378b29c3ff4a047e" UNIQUE ("pluggy_account_id"), CONSTRAINT "PK_54115ee388cdb6d86bb4bf5b2ea" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "transaction" ("id" uuid NOT NULL, "pluggy_transaction_id" character varying NOT NULL, "account_id" uuid NOT NULL, "description" character varying NOT NULL, "merchant_name" character varying, "amount_cents" integer NOT NULL, "occurred_on" date NOT NULL, "installment_number" integer, "total_installments" integer, "pluggy_status" character varying(20) NOT NULL, "category_id" uuid, "classification_status" character varying(20) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_348e213cebd4a2588c59a579ce4" UNIQUE ("pluggy_transaction_id"), CONSTRAINT "PK_89eadb93a89810556e1cbcd6ab9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ebd26322ed53be1f638ceb7398" ON "transaction"  ("occurred_on") `,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD CONSTRAINT "FK_e2652fa8c16723c83a00fb9b17e" FOREIGN KEY ("account_id") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" ADD CONSTRAINT "FK_abbe63b71ee4193f61c322ab497" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "transaction" DROP CONSTRAINT "FK_abbe63b71ee4193f61c322ab497"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transaction" DROP CONSTRAINT "FK_e2652fa8c16723c83a00fb9b17e"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_ebd26322ed53be1f638ceb7398"`);
    await queryRunner.query(`DROP TABLE "transaction"`);
    await queryRunner.query(`DROP TABLE "account"`);
  }
}
