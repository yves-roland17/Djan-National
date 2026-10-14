import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { AuthService } from '../auth/auth.service.js';
async function run() {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
        throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis');
    }
    const app = await NestFactory.createApplicationContext(AppModule);
    try {
        const admin = await app.get(AuthService).createAdmin(email, password);
        console.log(`Administrateur créé : ${admin.email}`);
    }
    finally {
        await app.close();
    }
}
run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
//# sourceMappingURL=create-admin.js.map