import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { validate } from "../src/shared/middlewares/validate.js";

describe("validate", () => {
  const schema = z.object({
    body: z.object({
      email: z.string().trim().email().toLowerCase(),
      age: z.coerce.number().int()
    }),
    params: z.object({ id: z.string().uuid() }).optional(),
    query: z.object({ page: z.coerce.number().int().positive() }).optional()
  });

  it("replaces request data with values parsed by zod", () => {
    const request = {
      body: { email: "  USER@EXAMPLE.COM ", age: "31" },
      params: { id: "123e4567-e89b-12d3-a456-426614174000" },
      query: { page: "2" }
    };
    const next = vi.fn();

    validate(schema)(request as never, {} as never, next);

    expect(request.body).toEqual({ email: "user@example.com", age: 31 });
    expect(request.params).toEqual({ id: "123e4567-e89b-12d3-a456-426614174000" });
    expect(request.query).toEqual({ page: 2 });
    expect(next).toHaveBeenCalledOnce();
  });

  it("propagates validation errors and does not call next", () => {
    const next = vi.fn();

    expect(() =>
      validate(schema)({ body: { email: "invalid", age: "x" }, params: {}, query: {} } as never, {} as never, next)
    ).toThrow(z.ZodError);
    expect(next).not.toHaveBeenCalled();
  });
});
