import type { Request, Response } from "express";
import { orderService } from "../services/order.service.js";

export const orderController = {
  async checkout(request: Request, response: Response) {
    return response.status(201).json(await orderService.checkout(request.user!.id));
  },

  async list(request: Request, response: Response) {
    if (request.user!.role === "admin" && request.query.all === "true") {
      return response.json(await orderService.listAll());
    }

    return response.json(await orderService.listByUser(request.user!.id));
  },

  async get(request: Request, response: Response) {
    return response.json(
      await orderService.getById(request.params.id, request.user!.id, request.user!.role === "admin")
    );
  },

  async updateStatus(request: Request, response: Response) {
    return response.json(await orderService.updateStatus(request.params.id, request.body.status));
  }
};
