import { z } from "zod";

const productBody = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().min(5),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  imageUrl: z.string().url().optional(),
  categoryId: z.string().uuid()
});

export const listProductsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional(),
    perPage: z.coerce.number().int().positive().optional(),
    search: z.string().trim().optional(),
    categoryId: z.string().uuid().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional()
  })
});

export const productIdSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});

export const createProductSchema = z.object({ body: productBody });

export const updateProductSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: productBody.partial().refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field"
  })
});
