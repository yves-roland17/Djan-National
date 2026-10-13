import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderDeliveryDetailsAndComment1760196130000 implements MigrationInterface {
  name = 'AddOrderDeliveryDetailsAndComment1760196130000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "orders" ADD "deliveryDetails" text');
    await queryRunner.query('ALTER TABLE "orders" ADD "comment" text');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "comment"');
    await queryRunner.query(
      'ALTER TABLE "orders" DROP COLUMN "deliveryDetails"',
    );
  }
}
