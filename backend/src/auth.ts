import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Request, RequestHandler } from 'express';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { HttpError } from './errors.js';

export const authenticate: RequestHandler = (request, _response, next) => {
  try {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer '))
      throw new HttpError(401, 'Jeton d’authentification requis');
    (request as Request & { user?: unknown }).user = jwt.verify(
      header.slice(7),
      config.jwtSecret,
    );
    next();
  } catch (error) {
    next(
      error instanceof HttpError
        ? error
        : new HttpError(401, 'Jeton invalide ou expiré'),
    );
  }
};

export async function login(email: string, password: string) {
  const admin = await prisma.admin.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!admin || !(await bcrypt.compare(password, admin.password)))
    throw new HttpError(401, 'Identifiants invalides');
  return {
    accessToken: jwt.sign(
      { sub: admin.id, email: admin.email },
      config.jwtSecret,
      { expiresIn: '8h' },
    ),
    admin: { id: admin.id, email: admin.email },
  };
}
