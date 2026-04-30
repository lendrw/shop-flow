import { OrderStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { loginSchema, refreshSchema, registerSchema } from "../src/modules/auth/dtos/auth.schemas.js";
import { cartItemBodySchema, updateCartItemSchema } from "../src/modules/cart/dtos/cart.schemas.js";
import { categoryBodySchema, categoryIdSchema } from "../src/modules/categories/dtos/category.schemas.js";
import { updateOrderStatusSchema } from "../src/modules/orders/dtos/order.schemas.js";
import { createProductSchema, listProductsSchema, updateProductSchema } from "../src/modules/products/dtos/product.schemas.js";

const uuid = "123e4567-e89b-12d3-a456-426614174000";

describe("schemas", () => {
  it("normalizes registration and login data", () => {
    expect(
      registerSchema.parse({
        body: { name: "  Maria  ", email: "  MARIA@EXAMPLE.COM ", password: "12345678" }
      }).body
    ).toEqual({ name: "Maria", email: "maria@example.com", password: "12345678" });

    expect(loginSchema.parse({ body: { email: "  USER@EXAMPLE.COM ", password: "secret" } }).body).toEqual({
      email: "user@example.com",
      password: "secret"
    });
  });

  it("validates required refresh token", () => {
    expect(refreshSchema.safeParse({ body: { refreshToken: "" } }).success).toBe(false);
    expect(refreshSchema.parse({ body: { refreshToken: "token" } }).body.refreshToken).toBe("token");
  });

  it("coerces product filters and body", () => {
    expect(
      listProductsSchema.parse({
        query: { page: "2", perPage: "24", search: "  camisa ", categoryId: uuid, minPrice: "10", maxPrice: "99" }
      }).query
    ).toEqual({
      page: 2,
      perPage: 24,
      search: "camisa",
      categoryId: uuid,
      minPrice: 10,
      maxPrice: 99
    });

    expect(
      createProductSchema.parse({
        body: {
          name: "  Product ",
          description: "  Valid description ",
          price: "20.5",
          stock: "7",
          imageUrl: "https://example.com/image.png",
          categoryId: uuid
        }
      }).body
    ).toMatchObject({ name: "Product", description: "Valid description", price: 20.5, stock: 7 });
  });

  it("requires at least one field when updating a product", () => {
    expect(updateProductSchema.safeParse({ params: { id: uuid }, body: {} }).success).toBe(false);
    expect(updateProductSchema.parse({ params: { id: uuid }, body: { stock: "0" } }).body).toEqual({ stock: 0 });
  });

  it("validates cart, category, and order status schemas", () => {
    expect(cartItemBodySchema.parse({ body: { productId: uuid, quantity: "3" } }).body).toEqual({
      productId: uuid,
      quantity: 3
    });
    expect(updateCartItemSchema.safeParse({ params: { productId: uuid }, body: { quantity: 0 } }).success).toBe(
      false
    );
    expect(categoryBodySchema.parse({ body: { name: "  Electronics " } }).body).toEqual({ name: "Electronics" });
    expect(categoryIdSchema.safeParse({ params: { id: "sem-uuid" } }).success).toBe(false);
    expect(updateOrderStatusSchema.parse({ params: { id: uuid }, body: { status: OrderStatus.paid } }).body).toEqual({
      status: OrderStatus.paid
    });
  });
});
