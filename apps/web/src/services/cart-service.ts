import { apiClient } from "@/lib/api-client";
import type { Cart } from "@/types/domain";

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`
  };
}

export const cartService = {
  get(token: string) {
    return apiClient<Cart>("/cart", {
      headers: authHeaders(token)
    });
  },

  addItem(token: string, productId: string, quantity = 1) {
    return apiClient<Cart>("/cart/items", {
      method: "POST",
      headers: authHeaders(token),
      body: { productId, quantity }
    });
  },

  updateItem(token: string, productId: string, quantity: number) {
    return apiClient<Cart>(`/cart/items/${productId}`, {
      method: "PATCH",
      headers: authHeaders(token),
      body: { quantity }
    });
  },

  removeItem(token: string, productId: string) {
    return apiClient<Cart>(`/cart/items/${productId}`, {
      method: "DELETE",
      headers: authHeaders(token)
    });
  }
};
