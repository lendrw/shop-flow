import { Prisma } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { errorHandler } from "../src/shared/middlewares/errorHandler.js";
import { AppError } from "../src/shared/errors/AppError.js";

function makeResponse() {
  const response = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis()
  };

  return response;
}

describe("errorHandler", () => {
  it("responds to AppError with the configured status and message", () => {
    const response = makeResponse();

    errorHandler(new AppError(403, "Access denied"), {} as never, response as never, vi.fn());

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({ message: "Access denied" });
  });

  it("formats Zod validation errors", () => {
    const response = makeResponse();
    const error = z.object({ email: z.string().email() }).safeParse({ email: "x" }).error!;

    errorHandler(error, {} as never, response as never, vi.fn());

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      message: "Validation error",
      issues: error.flatten()
    });
  });

  it.each([
    ["P2002", 409, "Record already exists"],
    ["P2025", 404, "Record not found"],
    ["P2003", 409, "Record has related data and cannot be removed"]
  ])("maps Prisma error %s", (code, statusCode, message) => {
    const response = makeResponse();
    const error = new Prisma.PrismaClientKnownRequestError("Prisma error", {
      code,
      clientVersion: "test"
    });

    errorHandler(error, {} as never, response as never, vi.fn());

    expect(response.status).toHaveBeenCalledWith(statusCode);
    expect(response.json).toHaveBeenCalledWith({ message });
  });

  it("returns an internal error for unhandled failures", () => {
    const response = makeResponse();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    errorHandler(new Error("boom"), {} as never, response as never, vi.fn());

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({ message: "Internal server error" });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
