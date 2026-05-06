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

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "canceled";

export type OrderItem = {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product?: Product;
};

export type Order = {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  createdAt?: string;
};
