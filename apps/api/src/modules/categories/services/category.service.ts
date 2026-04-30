import { AppError } from "../../../shared/errors/AppError.js";
import { categoryRepository } from "../repositories/category.repository.js";

export const categoryService = {
  list() {
    return categoryRepository.findAll();
  },

  create(data: { name: string }) {
    return categoryRepository.create(data);
  },

  async update(id: string, data: { name: string }) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new AppError(404, "Category not found");

    return categoryRepository.update(id, data);
  },

  async delete(id: string) {
    const category = await categoryRepository.findById(id);
    if (!category) throw new AppError(404, "Category not found");

    return categoryRepository.delete(id);
  }
};
