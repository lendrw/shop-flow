import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

export function errorHandler(error: Error, _request: Request, response: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({ message: error.message });
  }

  if (error instanceof ZodError) {
    return response.status(400).json({
      message: "Validation error",
      issues: error.flatten()
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return response.status(409).json({ message: "Record already exists" });
    }

    if (error.code === "P2025") {
      return response.status(404).json({ message: "Record not found" });
    }

    if (error.code === "P2003") {
      return response.status(409).json({ message: "Record has related data and cannot be removed" });
    }
  }

  console.error(error);
  return response.status(500).json({ message: "Internal server error" });
}
