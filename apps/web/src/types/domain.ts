export type Role = "user" | "admin";

export type Category = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  categoryId: string;
  category?: Category;
};

export type CartItem = {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
  subtotal: number;
};

export type Cart = {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type AuthSession = {
  user: User;
  accessToken: string;
  refreshToken: string;
};
