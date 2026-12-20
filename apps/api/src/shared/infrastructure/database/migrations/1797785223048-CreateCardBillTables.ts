import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCardBillTables1797785223048 implements MigrationInterface {
  name = 'CreateCardBillTables1797785223048';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "card_bill" ("id" uuid NOT NULL, "account_id" uuid NOT NULL, "month" character(7) NOT NULL, "closing_date" date, "due_date" date, "pluggy_bill_id" character varying, "total_cents" integer, "paid_cents" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_dbba56ef83324b2f0378244a981" UNIQUE ("pluggy_bill_id"), CONSTRAINT "UQ_512a4a17616e718dc303528146a" UNIQUE ("account_id", "month"), CONSTRAINT "PK_6c4b7d80f99e144a1a09b1db5e1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_bill_transaction" ("transaction_id" uuid NOT NULL, "card_bill_id" uuid NOT NULL, CONSTRAINT "PK_7f316bc65080a71fe58813be65e" PRIMARY KEY ("transaction_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1c477ebe3823850b6c762c0ed3" ON "card_bill_transaction"  ("card_bill_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "card_billing_cycle" ("account_id" uuid NOT NULL, "closing_day" smallint NOT NULL, "due_day" smallint NOT NULL, "months_from_closing_to_due" smallint NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_9f3b86709dbcedb3ae858ff6b41" PRIMARY KEY ("account_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "installment_plan" ("id" uuid NOT NULL, "account_id" uuid NOT NULL, "merchant_key" character varying NOT NULL, "display_name" character varying NOT NULL, "total_installments" integer NOT NULL, "amount_cents" integer NOT NULL, "first_month" character(7) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_3922fef3255408496dfc9936807" UNIQUE ("account_id", "merchant_key", "total_installments", "amount_cents", "first_month"), CONSTRAINT "PK_c848f86d22b51d3a12396e3bc84" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "installment_plan_transaction" ("transaction_id" uuid NOT NULL, "installment_plan_id" uuid NOT NULL, "installment_number" integer NOT NULL, CONSTRAINT "PK_71c372a4fdf8392dfe9deaf3ff4" PRIMARY KEY ("transaction_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_66e31a36d38e6a94a8bb7b5128" ON "installment_plan_transaction"  ("installment_plan_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "card_bill" ADD CONSTRAINT "FK_9d2eba9e28823a0b9f298528883" FOREIGN KEY ("account_id") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_bill_transaction" ADD CONSTRAINT "FK_7f316bc65080a71fe58813be65e" FOREIGN KEY ("transaction_id") REFERENCES "transaction"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_bill_transaction" ADD CONSTRAINT "FK_1c477ebe3823850b6c762c0ed33" FOREIGN KEY ("card_bill_id") REFERENCES "card_bill"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_billing_cycle" ADD CONSTRAINT "FK_9f3b86709dbcedb3ae858ff6b41" FOREIGN KEY ("account_id") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "installment_plan" ADD CONSTRAINT "FK_12d29d72646131d1269a61035bc" FOREIGN KEY ("account_id") REFERENCES "account"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "installment_plan_transaction" ADD CONSTRAINT "FK_71c372a4fdf8392dfe9deaf3ff4" FOREIGN KEY ("transaction_id") REFERENCES "transaction"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "installment_plan_transaction" ADD CONSTRAINT "FK_66e31a36d38e6a94a8bb7b51281" FOREIGN KEY ("installment_plan_id") REFERENCES "installment_plan"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "installment_plan_transaction" DROP CONSTRAINT "FK_66e31a36d38e6a94a8bb7b51281"`,
    );
    await queryRunner.query(
      `ALTER TABLE "installment_plan_transaction" DROP CONSTRAINT "FK_71c372a4fdf8392dfe9deaf3ff4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "installment_plan" DROP CONSTRAINT "FK_12d29d72646131d1269a61035bc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_billing_cycle" DROP CONSTRAINT "FK_9f3b86709dbcedb3ae858ff6b41"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_bill_transaction" DROP CONSTRAINT "FK_1c477ebe3823850b6c762c0ed33"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_bill_transaction" DROP CONSTRAINT "FK_7f316bc65080a71fe58813be65e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_bill" DROP CONSTRAINT "FK_9d2eba9e28823a0b9f298528883"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_66e31a36d38e6a94a8bb7b5128"`);
    await queryRunner.query(`DROP TABLE "installment_plan_transaction"`);
    await queryRunner.query(`DROP TABLE "installment_plan"`);
    await queryRunner.query(`DROP TABLE "card_billing_cycle"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_1c477ebe3823850b6c762c0ed3"`);
    await queryRunner.query(`DROP TABLE "card_bill_transaction"`);
    await queryRunner.query(`DROP TABLE "card_bill"`);
  }
}
