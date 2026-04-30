import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { categoryRepositoryMock, productRepositoryMock } = vi.hoisted(() => ({
  categoryRepositoryMock: {
    findById: vi.fn()
  },
  productRepositoryMock: {
    findMany: vi.fn(),
    count: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  }
}));

vi.mock("../src/modules/categories/repositories/category.repository.js", () => ({
  categoryRepository: categoryRepositoryMock
}));

vi.mock("../src/modules/products/repositories/product.repository.js", () => ({
  productRepository: productRepositoryMock
}));

const { productService } = await import("../src/modules/products/services/product.service.js");

const product = {
  id: "product-1",
  name: "Product",
  description: "Description",
  price: new Prisma.Decimal("25.50"),
  stock: 5,
  imageUrl: null,
  categoryId: "category-1",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z")
};

describe("productService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists products with filters, pagination, and serialization", async () => {
    productRepositoryMock.findMany.mockResolvedValue([product]);
    productRepositoryMock.count.mockResolvedValue(21);

    await expect(
      productService.list({
        page: 2,
        perPage: 10,
        search: "camisa",
        categoryId: "category-1",
        minPrice: 10,
        maxPrice: 50
      })
    ).resolves.toMatchObject({
      data: [{ id: "product-1", price: 25.5 }],
      meta: { page: 2, perPage: 10, total: 21, totalPages: 3 }
    });

    expect(productRepositoryMock.findMany).toHaveBeenCalledWith({
      where: {
        name: { contains: "camisa", mode: "insensitive" },
        categoryId: "category-1",
        price: { gte: 10, lte: 50 }
      },
      skip: 10,
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { category: true }
    });
    expect(productRepositoryMock.count).toHaveBeenCalledWith({
      name: { contains: "camisa", mode: "insensitive" },
      categoryId: "category-1",
      price: { gte: 10, lte: 50 }
    });
  });

  it("returns an existing product serialized", async () => {
    productRepositoryMock.findById.mockResolvedValue(product);

    await expect(productService.get("product-1")).resolves.toMatchObject({ id: "product-1", price: 25.5 });
  });

  it("fails when fetching a missing product", async () => {
    productRepositoryMock.findById.mockResolvedValue(null);

    await expect(productService.get("missing")).rejects.toMatchObject({
      statusCode: 404,
      message: "Product not found"
    });
  });

  it("creates a product when the category exists", async () => {
    categoryRepositoryMock.findById.mockResolvedValue({ id: "category-1" });
    productRepositoryMock.create.mockResolvedValue(product);

    await expect(
      productService.create({
        name: "Product",
        description: "Description",
        price: 25.5,
        stock: 5,
        categoryId: "category-1"
      })
    ).resolves.toMatchObject({ price: 25.5 });
    expect(categoryRepositoryMock.findById).toHaveBeenCalledWith("category-1");
  });

  it("does not create a product when the category does not exist", async () => {
    categoryRepositoryMock.findById.mockResolvedValue(null);

    await expect(
      productService.create({
        name: "Product",
        description: "Description",
        price: 25.5,
        stock: 5,
        categoryId: "category-1"
      })
    ).rejects.toMatchObject({
      statusCode: 404,
      message: "Category not found"
    });
    expect(productRepositoryMock.create).not.toHaveBeenCalled();
  });

  it("updates a product and validates a new category when provided", async () => {
    productRepositoryMock.findById.mockResolvedValue(product);
    categoryRepositoryMock.findById.mockResolvedValue({ id: "category-2" });
    productRepositoryMock.update.mockResolvedValue({ ...product, categoryId: "category-2", price: new Prisma.Decimal("30") });

    await expect(productService.update("product-1", { categoryId: "category-2", price: 30 })).resolves.toMatchObject({
      categoryId: "category-2",
      price: 30
    });
    expect(categoryRepositoryMock.findById).toHaveBeenCalledWith("category-2");
  });

  it("removes an existing product", async () => {
    productRepositoryMock.findById.mockResolvedValue(product);
    productRepositoryMock.delete.mockResolvedValue(product);

    await expect(productService.delete("product-1")).resolves.toBeUndefined();
    expect(productRepositoryMock.delete).toHaveBeenCalledWith("product-1");
  });
});
