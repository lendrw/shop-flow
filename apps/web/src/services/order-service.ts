import { apiClient } from "@/lib/api-client";
import type { Order } from "@/types/domain";

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`
  };
}

export const orderService = {
  checkout(token: string) {
    return apiClient<Order>("/orders", {
      method: "POST",
      headers: authHeaders(token)
    });
  },

  list(token: string) {
    return apiClient<Order[]>("/orders", {
      headers: authHeaders(token)
    });
  }
};
