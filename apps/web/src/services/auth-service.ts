import { apiClient } from "@/lib/api-client";
import type { AuthSession } from "@/types/domain";

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = LoginInput & {
  name: string;
};

export const authService = {
  register(input: RegisterInput) {
    return apiClient<AuthSession>("/auth/register", {
      method: "POST",
      body: input
    });
  },

  login(input: LoginInput) {
    return apiClient<AuthSession>("/auth/login", {
      method: "POST",
      body: input
    });
  }
};
