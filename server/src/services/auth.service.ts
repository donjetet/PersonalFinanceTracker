import { randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { seedDefaultCategories } from './seed.service';
import { AppError } from '../middleware/errorHandler';
import type { RegisterInput, LoginInput } from '../validators/auth.validator';

function signAccessToken(payload: { id: string; email: string; name: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN } as any);
}

function signRefreshToken(payload: { id: string }) {
  // A random jwtid makes every refresh token unique. Without it, two tokens
  // issued to the same user in the same second are identical strings: a login
  // right after sign-up hits the unique constraint, and a refresh hands back
  // the very token it was meant to retire.
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    jwtid: randomUUID(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);
}

export async function register(data: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError(409, 'Email already in use');

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: { email: data.email, name: data.name, passwordHash },
  });

  await seedDefaultCategories(user.id);

  const accessToken = signAccessToken({ id: user.id, email: user.email, name: user.name });
  const refreshToken = signRefreshToken({ id: user.id });

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

  return { accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name } };
}

export async function login(data: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) throw new AppError(401, 'Invalid credentials');

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) throw new AppError(401, 'Invalid credentials');

  const accessToken = signAccessToken({ id: user.id, email: user.email, name: user.name });
  const refreshToken = signRefreshToken({ id: user.id });

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

  return { accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name } };
}

export async function refreshTokens(token: string) {
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError(401, 'Invalid refresh token');
  }

  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as { id: string };
  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user) throw new AppError(401, 'User not found');

  await prisma.refreshToken.delete({ where: { token } });

  const newAccess = signAccessToken({ id: user.id, email: user.email, name: user.name });
  const newRefresh = signRefreshToken({ id: user.id });

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({ data: { token: newRefresh, userId: user.id, expiresAt } });

  return { accessToken: newAccess, refreshToken: newRefresh };
}

export async function logout(token: string) {
  await prisma.refreshToken.deleteMany({ where: { token } });
}
