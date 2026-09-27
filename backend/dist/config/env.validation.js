import Joi from 'joi';
const validDatabaseUrl = Joi.string()
    .uri({ scheme: ['postgres', 'postgresql'] })
    .required();
const databaseCredential = Joi.when('DATABASE_URL', {
    is: validDatabaseUrl,
    then: Joi.string().optional(),
    otherwise: Joi.string().required(),
});
export const environmentValidationSchema = Joi.object({
    NODE_ENV: Joi.string()
        .valid('development', 'test', 'production')
        .default('development'),
    DATABASE_URL: Joi.string()
        .uri({ scheme: ['postgres', 'postgresql'] })
        .allow('')
        .optional(),
    DATABASE_HOST: databaseCredential,
    DATABASE_PORT: Joi.number().port().default(5432),
    DATABASE_USER: databaseCredential,
    DATABASE_PASSWORD: Joi.when('DATABASE_URL', {
        is: validDatabaseUrl,
        then: Joi.string().allow('').optional(),
        otherwise: Joi.string().allow('').required(),
    }),
    DATABASE_NAME: databaseCredential,
    JWT_SECRET: Joi.string().min(32).required(),
    WHATSAPP_BUSINESS_PHONE: Joi.string()
        .pattern(/^\d{8,15}$/)
        .required(),
    PORT: Joi.number().port().default(3000),
    CORS_ORIGINS: Joi.when('NODE_ENV', {
        is: 'production',
        then: Joi.string().min(1).required(),
        otherwise: Joi.string().allow('').default(''),
    }),
});
//# sourceMappingURL=env.validation.js.map