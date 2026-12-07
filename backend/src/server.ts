import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import app from './app.js';
import { config } from './config.js';
import { prisma } from './prisma.js';

mkdirSync(join(process.cwd(), 'uploads', 'products'), { recursive: true });
const server = app.listen(config.port, () =>
  console.log(`API Express démarrée sur http://localhost:${config.port}`),
);

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
