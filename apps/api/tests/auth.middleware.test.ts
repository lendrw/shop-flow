import jwt from "jsonwebtoken";
import { describe, expect, it, vi } from "vitest";
import { ensureAuthenticated, ensureRole } from "../src/shared/middlewares/auth.js";
import { AppError } from "../src/shared/errors/AppError.js";

describe("auth middleware", () => {
  it("rejects requests without a bearer token", () => {
    const run = () => ensureAuthenticated({ headers: {} } as never, {} as never, vi.fn());

    expect(run).toThrow(AppError);
    expect(run).toThrow("Missing token");
  });

  it("rejects an invalid token", () => {
    const run = () =>
      ensureAuthenticated({ headers: { authorization: "Bearer invalid-token" } } as never, {} as never, vi.fn());

    expect(run).toThrow(AppError);
    expect(run).toThrow("Invalid or expired token");
  });

  it("sets request.user when the token is valid", () => {
    const request = {
      headers: {
        authorization: `Bearer ${jwt.sign({ role: "admin" }, process.env.JWT_ACCESS_SECRET!, {
          subject: "user-1"
        })}`
      }
    };
    const next = vi.fn();

    ensureAuthenticated(request as never, {} as never, next);

    expect(request).toMatchObject({ user: { id: "user-1", role: "admin" } });
    expect(next).toHaveBeenCalledOnce();
  });

  it("allows the expected role", () => {
    const next = vi.fn();

    ensureRole("admin")({ user: { id: "user-1", role: "admin" } } as never, {} as never, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it("blocks roles that do not match", () => {
    const run = () => ensureRole("admin")({ user: { id: "user-1", role: "user" } } as never, {} as never, vi.fn());

    expect(run).toThrow(AppError);
    expect(run).toThrow("Access denied");
  });
});
