import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { cartService } from "../src/modules/cart/services/cart.service.js";

describe("cartService.calculateTotal", () => {
  it("sums item subtotals using decimal price and quantity", () => {
    expect(
      cartService.calculateTotal([
        { quantity: 2, product: { price: new Prisma.Decimal("12.50") } },
        { quantity: 3, product: { price: new Prisma.Decimal("4.25") } }
      ])
    ).toBe(37.75);
  });

  it("returns zero for an empty list", () => {
    expect(cartService.calculateTotal([])).toBe(0);
  });
});
