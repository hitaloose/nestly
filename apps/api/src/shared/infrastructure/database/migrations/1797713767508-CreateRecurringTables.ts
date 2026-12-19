import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRecurringTables1797713767508 implements MigrationInterface {
  name = 'CreateRecurringTables1797713767508';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "recurring_value_version" ("recurring_expense_id" uuid NOT NULL, "effective_from" character(7) NOT NULL, "amount_cents" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_e757919f80adb1518f6a4bc043c" PRIMARY KEY ("recurring_expense_id", "effective_from"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "recurring_expense" ("id" uuid NOT NULL, "name" character varying(40) NOT NULL, "kind" character varying(20) NOT NULL, "category_id" uuid NOT NULL, "due_day" smallint NOT NULL, "start_month" character(7) NOT NULL, "end_month" character(7), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_e10f09121d23af7e23a0028ba00" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "monthly_entry" ("id" uuid NOT NULL, "recurring_expense_id" uuid NOT NULL, "month" character(7) NOT NULL, "expected_cents" integer NOT NULL, "actual_cents" integer, "status" character varying(20) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe041f14c939449ee61a326c766" UNIQUE ("recurring_expense_id", "month"), CONSTRAINT "PK_4e895ee0d1812dfdf8fcffcbdcc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_629306bfd9fb0f7483821a9e54" ON "monthly_entry"  ("month") `,
    );
    await queryRunner.query(
      `ALTER TABLE "recurring_value_version" ADD CONSTRAINT "FK_a36192d5a1aec3c9d69de3df669" FOREIGN KEY ("recurring_expense_id") REFERENCES "recurring_expense"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recurring_expense" ADD CONSTRAINT "FK_f472a254aea09af216f17527dbc" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" ADD CONSTRAINT "FK_95612196779d1f72c2d73338f31" FOREIGN KEY ("recurring_expense_id") REFERENCES "recurring_expense"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "monthly_entry" DROP CONSTRAINT "FK_95612196779d1f72c2d73338f31"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recurring_expense" DROP CONSTRAINT "FK_f472a254aea09af216f17527dbc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recurring_value_version" DROP CONSTRAINT "FK_a36192d5a1aec3c9d69de3df669"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_629306bfd9fb0f7483821a9e54"`);
    await queryRunner.query(`DROP TABLE "monthly_entry"`);
    await queryRunner.query(`DROP TABLE "recurring_expense"`);
    await queryRunner.query(`DROP TABLE "recurring_value_version"`);
  }
}
