import bcrypt from 'bcryptjs';
import { prisma } from '../prisma/client';
import { signToken } from '../middleware/auth';
import { Conflict, Unauthorized, NotFound } from '../utils/AppError';
import { env } from '../config/env';
import { LoginInput, RegisterInput, UpdateProfileInput } from '../validators/auth.validators';

function publicUser<T extends { passwordHash?: unknown }>(user: T) {
  const { passwordHash: _omit, ...rest } = user as any;
  return rest;
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw Conflict('Email already registered');

    const passwordHash = await bcrypt.hash(input.password, env.bcryptSaltRounds);

    const user = await prisma.user.create({
      data: {
        fullName: input.fullName,
        email: input.email,
        passwordHash,
        age: input.age,
        weight: input.weight,
        height: input.height,
        gender: input.gender,
      },
    });

    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    return { user: publicUser(user), token };
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw Unauthorized('Invalid email or password');

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw Unauthorized('Invalid email or password');

    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    return { user: publicUser(user), token };
  },

  async me(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw NotFound('User not found');
    return publicUser(user);
  },

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: input,
    });
    return publicUser(user);
  },
};
