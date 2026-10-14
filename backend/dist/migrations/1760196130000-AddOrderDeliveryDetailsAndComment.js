export class AddOrderDeliveryDetailsAndComment1760196130000 {
    name = 'AddOrderDeliveryDetailsAndComment1760196130000';
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE "orders" ADD "deliveryDetails" text');
        await queryRunner.query('ALTER TABLE "orders" ADD "comment" text');
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "comment"');
        await queryRunner.query('ALTER TABLE "orders" DROP COLUMN "deliveryDetails"');
    }
}
//# sourceMappingURL=1760196130000-AddOrderDeliveryDetailsAndComment.js.map