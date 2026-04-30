import { Prisma } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { serializeOrder, serializeProduct, toNumber } from "../src/shared/utils/serialize.js";

describe("serialize utils", () => {
  it("converts Decimal and number values to number", () => {
    expect(toNumber(new Prisma.Decimal("19.90"))).toBe(19.9);
    expect(toNumber(7)).toBe(7);
  });

  it("serializes product price while preserving other fields", () => {
    expect(
      serializeProduct({
        id: "product-1",
        name: "Product",
        price: new Prisma.Decimal("42.50")
      })
    ).toEqual({
      id: "product-1",
      name: "Product",
      price: 42.5
    });
  });

  it("serializes order total and item prices", () => {
    expect(
      serializeOrder({
        id: "order-1",
        total: new Prisma.Decimal("100.00"),
        items: [
          { id: "item-1", price: new Prisma.Decimal("40.25") },
          { id: "item-2", price: new Prisma.Decimal("59.75") }
        ]
      })
    ).toEqual({
      id: "order-1",
      total: 100,
      items: [
        { id: "item-1", price: 40.25 },
        { id: "item-2", price: 59.75 }
      ]
    });
  });

  it("keeps items undefined when the order does not load them", () => {
    expect(serializeOrder({ id: "order-1", total: new Prisma.Decimal("10") })).toEqual({
      id: "order-1",
      total: 10,
      items: undefined
    });
  });
});
