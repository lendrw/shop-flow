import type { Request, Response } from "express";
import { authService } from "../services/auth.service.js";

export const authController = {
  async register(request: Request, response: Response) {
    const result = await authService.register(request.body);
    return response.status(201).json(result);
  },

  async login(request: Request, response: Response) {
    const result = await authService.login(request.body.email, request.body.password);
    return response.json(result);
  },

  async refresh(request: Request, response: Response) {
    const result = await authService.refresh(request.body.refreshToken);
    return response.json(result);
  },

  async logout(request: Request, response: Response) {
    await authService.logout(request.user!.id);
    return response.status(204).send();
  }
};
