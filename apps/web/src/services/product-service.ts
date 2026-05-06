import { apiClient } from "@/lib/api-client";
import type { ApiListResponse } from "@/types/api";
import type { Product } from "@/types/domain";

export type ProductFilters = {
  page?: number;
  perPage?: number;
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
};

export type ProductInput = {
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
  categoryId: string;
};

export const productService = {
  list(filters: ProductFilters = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });

    const query = params.toString();
    return apiClient<ApiListResponse<Product>>(`/products${query ? `?${query}` : ""}`);
  },

  get(id: string) {
    return apiClient<Product>(`/products/${id}`);
  },

  create(input: ProductInput, token: string) {
    return apiClient<Product>("/products", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: input
    });
  }
};
