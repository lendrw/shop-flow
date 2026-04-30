import type { Request, Response } from "express";
import { productService } from "../services/product.service.js";
import type { ProductFilters } from "../services/product.service.js";

export const productController = {
  async list(request: Request, response: Response) {
    return response.json(await productService.list(request.query as ProductFilters));
  },

  async get(request: Request, response: Response) {
    return response.json(await productService.get(request.params.id));
  },

  async create(request: Request, response: Response) {
    return response.status(201).json(await productService.create(request.body));
  },

  async update(request: Request, response: Response) {
    return response.json(await productService.update(request.params.id, request.body));
  },

  async delete(request: Request, response: Response) {
    await productService.delete(request.params.id);
    return response.status(204).send();
  }
};
