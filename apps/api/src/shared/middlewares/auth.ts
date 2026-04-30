import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "@prisma/client";
import { env } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

type JwtPayload = {
  sub: string;
  role: Role;
};

export function ensureAuthenticated(request: Request, _response: Response, next: NextFunction) {
  const header = request.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    throw new AppError(401, "Missing token");
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    request.user = {
      id: decoded.sub,
      role: decoded.role
    };
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}

export function ensureRole(role: Role) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (request.user?.role !== role) {
      throw new AppError(403, "Access denied");
    }

    next();
  };
}
