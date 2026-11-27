import { createApplication } from './application.js';

const nestApplication = await createApplication();
await nestApplication.init();

export default nestApplication.getHttpAdapter().getInstance();
