import { z } from "zod";

export const cartItemBodySchema = z.object({
  body: z.object({
    productId: z.string().uuid(),
    quantity: z.coerce.number().int().positive()
  })
});

export const cartItemParamsSchema = z.object({
  params: z.object({
    productId: z.string().uuid()
  })
});

export const updateCartItemSchema = z.object({
  params: z.object({
    productId: z.string().uuid()
  }),
  body: z.object({
    quantity: z.coerce.number().int().positive()
  })
});
