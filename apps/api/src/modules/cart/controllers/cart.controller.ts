import type { Request, Response } from "express";
import { cartService } from "../services/cart.service.js";

export const cartController = {
  async get(request: Request, response: Response) {
    return response.json(await cartService.get(request.user!.id));
  },

  async addItem(request: Request, response: Response) {
    const cart = await cartService.addItem(request.user!.id, request.body.productId, request.body.quantity);
    return response.status(201).json(cart);
  },

  async updateItem(request: Request, response: Response) {
    const cart = await cartService.updateItem(request.user!.id, request.params.productId, request.body.quantity);
    return response.json(cart);
  },

  async removeItem(request: Request, response: Response) {
    const cart = await cartService.removeItem(request.user!.id, request.params.productId);
    return response.json(cart);
  }
};
