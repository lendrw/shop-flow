import { Prisma } from "@prisma/client";
import { prisma } from "../../../shared/providers/prisma.js";
import { AppError } from "../../../shared/errors/AppError.js";
import { toNumber } from "../../../shared/utils/serialize.js";

function serializeCart(cart: NonNullable<Awaited<ReturnType<typeof getCartWithItems>>>) {
  const items = cart.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    product: {
      ...item.product,
      price: toNumber(item.product.price)
    },
    subtotal: toNumber(item.product.price) * item.quantity
  }));

  return {
    id: cart.id,
    userId: cart.userId,
    items,
    total: items.reduce((sum, item) => sum + item.subtotal, 0)
  };
}

function getCartWithItems(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: { product: true }
      }
    }
  });
}

export const cartService = {
  async get(userId: string) {
    return serializeCart(await getCartWithItems(userId));
  },

  async addItem(userId: string, productId: string, quantity: number) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new AppError(404, "Product not found");
    if (product.stock < quantity) throw new AppError(400, "Insufficient stock");

    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId }
    });

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } }
    });

    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (product.stock < nextQuantity) throw new AppError(400, "Insufficient stock");

    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { cartId: cart.id, productId, quantity }
    });

    return this.get(userId);
  },

  async updateItem(userId: string, productId: string, quantity: number) {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw new AppError(404, "Cart not found");

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new AppError(404, "Product not found");
    if (product.stock < quantity) throw new AppError(400, "Insufficient stock");

    await prisma.cartItem.update({
      where: { cartId_productId: { cartId: cart.id, productId } },
      data: { quantity }
    });

    return this.get(userId);
  },

  async removeItem(userId: string, productId: string) {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw new AppError(404, "Cart not found");

    await prisma.cartItem.delete({
      where: { cartId_productId: { cartId: cart.id, productId } }
    });

    return this.get(userId);
  },

  calculateTotal(items: Array<{ quantity: number; product: { price: Prisma.Decimal } }>) {
    return items.reduce((sum, item) => sum + toNumber(item.product.price) * item.quantity, 0);
  }
};
