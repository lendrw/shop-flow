import type { Request, Response } from "express";
import { categoryService } from "../services/category.service.js";

export const categoryController = {
  async list(_request: Request, response: Response) {
    return response.json(await categoryService.list());
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await categoryService.create(request.body));
  },

  async update(request: Request, response: Response) {
    return response.json(await categoryService.update(request.params.id, request.body));
  },

  async delete(request: Request, response: Response) {
    await categoryService.delete(request.params.id);
    return response.status(204).send();
  }
};
