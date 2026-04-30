import { describe, expect, it, vi } from "vitest";
import { sanitizeInputs } from "../src/shared/middlewares/sanitize.js";

describe("sanitizeInputs", () => {
  it("removes spaces and null bytes recursively from body, query, and params", () => {
    const request = {
      body: {
        name: "  Camiseta\0  ",
        tags: [" nova ", "promo\0"],
        nested: { value: " ok " },
        count: 2
      },
      query: { search: "  sneakers\0" },
      params: { id: " abc\0 " }
    };
    const next = vi.fn();

    sanitizeInputs(request as never, {} as never, next);

    expect(request).toEqual({
      body: {
        name: "Camiseta",
        tags: ["nova", "promo"],
        nested: { value: "ok" },
        count: 2
      },
      query: { search: "sneakers" },
      params: { id: "abc" }
    });
    expect(next).toHaveBeenCalledOnce();
  });
});
