import { apiClient } from "@/lib/api-client";
import type { Category } from "@/types/domain";

export const categoryService = {
  list() {
    return apiClient<Category[]>("/categories");
  }
};
