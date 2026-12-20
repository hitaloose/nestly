import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCategoryBudgetLimit1797725568739 implements MigrationInterface {
  name = 'CreateCategoryBudgetLimit1797725568739';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "category_budget_limit" ("category_id" uuid NOT NULL, "effective_from" character(7) NOT NULL, "amount_cents" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_edb2173b07dc983647b0401961d" PRIMARY KEY ("category_id", "effective_from"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "category_budget_limit" ADD CONSTRAINT "FK_504946d22a4d3b5f25447f04630" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "category_budget_limit" DROP CONSTRAINT "FK_504946d22a4d3b5f25447f04630"`,
    );
    await queryRunner.query(`DROP TABLE "category_budget_limit"`);
  }
}
