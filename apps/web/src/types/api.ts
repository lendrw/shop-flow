export type ApiListResponse<TItem> = {
  data: TItem[];
  meta: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
};

export type ApiErrorResponse = {
  message: string;
  issues?: unknown;
};
