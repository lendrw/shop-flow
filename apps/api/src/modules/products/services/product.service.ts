import type { Prisma } from "@prisma/client";
import { AppError } from "../../../shared/errors/AppError.js";
import { getPagination } from "../../../shared/utils/pagination.js";
import { serializeProduct } from "../../../shared/utils/serialize.js";
import { categoryRepository } from "../../categories/repositories/category.repository.js";
import { productRepository } from "../repositories/product.repository.js";

export type ProductFilters = {
  page?: number;
  perPage?: number;
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
};

type ProductInput = {
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
  categoryId: string;
};

function buildWhere(filters: ProductFilters): Prisma.ProductWhereInput {
  return {
    name: filters.search ? { contains: filters.search, mode: "insensitive" } : undefined,
    categoryId: filters.categoryId,
    price:
      filters.minPrice !== undefined || filters.maxPrice !== undefined
        ? { gte: filters.minPrice, lte: filters.maxPrice }
        : undefined
  };
}

async function ensureCategory(categoryId: string) {
  const category = await categoryRepository.findById(categoryId);
  if (!category) throw new AppError(404, "Category not found");
}

export const productService = {
  async list(filters: ProductFilters) {
    const { page, perPage, skip, take } = getPagination(filters.page, filters.perPage);
    const where = buildWhere(filters);
    const [products, total] = await Promise.all([
      productRepository.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { category: true }
      }),
      productRepository.count(where)
    ]);

    return {
      data: products.map(serializeProduct),
      meta: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage)
      }
    };
  },

  async get(id: string) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError(404, "Product not found");
    return serializeProduct(product);
  },

  async create(data: ProductInput) {
    await ensureCategory(data.categoryId);
    const product = await productRepository.create(data);
    return serializeProduct(product);
  },

  async update(id: string, data: Partial<ProductInput>) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError(404, "Product not found");
    if (data.categoryId) await ensureCategory(data.categoryId);

    return serializeProduct(await productRepository.update(id, data));
  },

  async delete(id: string) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError(404, "Product not found");

    await productRepository.delete(id);
  }
};
