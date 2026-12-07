import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password)
  throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis');
if (password.length < 12)
  throw new Error(
    'Le mot de passe administrateur doit contenir au moins 12 caractères',
  );
const existing = await prisma.admin.findUnique({ where: { email } });
if (existing) throw new Error('Un administrateur existe déjà pour cet e-mail');
const admin = await prisma.admin.create({
  data: { email, password: await bcrypt.hash(password, 10) },
});
console.log(`Administrateur créé : ${admin.email}`);
await prisma.$disconnect();
