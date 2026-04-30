import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { Role, User } from "@prisma/client";
import { env } from "../../../config/env.js";
import { prisma } from "../../../shared/providers/prisma.js";
import { AppError } from "../../../shared/errors/AppError.js";
import { userRepository } from "../../users/repositories/user.repository.js";

type AuthUser = Pick<User, "id" | "name" | "email" | "role">;

function publicUser(user: User): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

function signAccessToken(user: AuthUser) {
  return jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"]
  });
}

function signRefreshToken(user: AuthUser) {
  return jwt.sign({ role: user.role }, env.JWT_REFRESH_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"]
  });
}

async function issueTokens(user: User) {
  const safeUser = publicUser(user);
  const accessToken = signAccessToken(safeUser);
  const refreshToken = signRefreshToken(safeUser);

  await userRepository.updateRefreshToken(user.id, refreshToken);

  return { user: safeUser, accessToken, refreshToken };
}

export const authService = {
  async register(data: { name: string; email: string; password: string }) {
    const exists = await userRepository.findByEmail(data.email);
    if (exists) {
      throw new AppError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: passwordHash
        }
      });

      await tx.cart.create({ data: { userId: created.id } });
      return created;
    });

    return issueTokens(user);
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new AppError(401, "Invalid credentials");
    }

    await prisma.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id }
    });

    return issueTokens(user);
  },

  async refresh(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string; role: Role };
      const user = await userRepository.findById(decoded.sub);

      if (!user || user.refreshToken !== refreshToken) {
        throw new AppError(401, "Invalid refresh token");
      }

      return issueTokens(user);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(401, "Invalid refresh token");
    }
  },

  async logout(userId: string) {
    await userRepository.updateRefreshToken(userId, null);
  }
};
