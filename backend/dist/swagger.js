import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
export function setupSwagger(app) {
    const config = new DocumentBuilder()
        .setTitle('API Boutique WhatsApp')
        .setDescription("Documentation de l'API backend")
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
}
//# sourceMappingURL=swagger.js.map