import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLabOsAndMaterialToAnalyses1790856601771 implements MigrationInterface {
  name = 'AddLabOsAndMaterialToAnalyses1790856601771';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyses" ADD COLUMN IF NOT EXISTS "lab_os_number" varchar`,
    );
    await queryRunner.query(
      `ALTER TABLE "analyses" ADD COLUMN IF NOT EXISTS "material" varchar DEFAULT 'Solo'`,
    );
    await queryRunner.query(
      `ALTER TABLE "analyses" ADD COLUMN IF NOT EXISTS "receipt_date" varchar`,
    );
    await queryRunner.query(
      `ALTER TABLE "analyses" ADD COLUMN IF NOT EXISTS "completion_date" varchar`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyses" DROP COLUMN IF EXISTS "completion_date"`,
    );
    await queryRunner.query(
      `ALTER TABLE "analyses" DROP COLUMN IF EXISTS "receipt_date"`,
    );
    await queryRunner.query(
      `ALTER TABLE "analyses" DROP COLUMN IF EXISTS "material"`,
    );
    await queryRunner.query(
      `ALTER TABLE "analyses" DROP COLUMN IF EXISTS "lab_os_number"`,
    );
  }
}
