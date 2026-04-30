import { beforeEach, describe, expect, it, vi } from "vitest";

const { categoryRepositoryMock } = vi.hoisted(() => ({
  categoryRepositoryMock: {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn()
  }
}));

vi.mock("../src/modules/categories/repositories/category.repository.js", () => ({
  categoryRepository: categoryRepositoryMock
}));

const { categoryService } = await import("../src/modules/categories/services/category.service.js");

describe("categoryService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists categories through the repository", async () => {
    const categories = [{ id: "category-1", name: "Electronics" }];
    categoryRepositoryMock.findAll.mockResolvedValue(categories);

    await expect(categoryService.list()).resolves.toBe(categories);
  });

  it("creates a category through the repository", async () => {
    const category = { id: "category-1", name: "Electronics" };
    categoryRepositoryMock.create.mockResolvedValue(category);

    await expect(categoryService.create({ name: "Electronics" })).resolves.toBe(category);
    expect(categoryRepositoryMock.create).toHaveBeenCalledWith({ name: "Electronics" });
  });

  it("updates an existing category", async () => {
    categoryRepositoryMock.findById.mockResolvedValue({ id: "category-1" });
    categoryRepositoryMock.update.mockResolvedValue({ id: "category-1", name: "Home" });

    await expect(categoryService.update("category-1", { name: "Home" })).resolves.toEqual({
      id: "category-1",
      name: "Home"
    });
    expect(categoryRepositoryMock.update).toHaveBeenCalledWith("category-1", { name: "Home" });
  });

  it("fails when updating a missing category", async () => {
    categoryRepositoryMock.findById.mockResolvedValue(null);

    await expect(categoryService.update("missing", { name: "Home" })).rejects.toMatchObject({
      statusCode: 404,
      message: "Category not found"
    });
    expect(categoryRepositoryMock.update).not.toHaveBeenCalled();
  });

  it("removes an existing category", async () => {
    categoryRepositoryMock.findById.mockResolvedValue({ id: "category-1" });
    categoryRepositoryMock.delete.mockResolvedValue({ id: "category-1" });

    await expect(categoryService.delete("category-1")).resolves.toEqual({ id: "category-1" });
    expect(categoryRepositoryMock.delete).toHaveBeenCalledWith("category-1");
  });

  it("fails when removing a missing category", async () => {
    categoryRepositoryMock.findById.mockResolvedValue(null);

    await expect(categoryService.delete("missing")).rejects.toMatchObject({
      statusCode: 404,
      message: "Category not found"
    });
    expect(categoryRepositoryMock.delete).not.toHaveBeenCalled();
  });
});
