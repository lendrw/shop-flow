import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "../../../shared/providers/prisma.js";
import { AppError } from "../../../shared/errors/AppError.js";
import { serializeOrder, toNumber } from "../../../shared/utils/serialize.js";
import { cartService } from "../../cart/services/cart.service.js";

const orderInclude = {
  items: {
    include: {
      product: true
    }
  }
} as const;

export const orderService = {
  async checkout(userId: string) {
    const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: { items: { include: { product: true } } }
      });

      if (!cart || cart.items.length === 0) {
        throw new AppError(400, "Cart is empty");
      }

      for (const item of cart.items) {
        if (item.product.stock < item.quantity) {
          throw new AppError(400, `Insufficient stock for ${item.product.name}`);
        }
      }

      const total = cartService.calculateTotal(cart.items);

      const created = await tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price
            }))
          }
        },
        include: orderInclude
      });

      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return created;
    });

    return serializeOrder(order);
  },

  async listByUser(userId: string) {
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: orderInclude
    });

    return orders.map(serializeOrder);
  },

  async listAll() {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { ...orderInclude, user: { select: { id: true, name: true, email: true } } }
    });

    return orders.map(serializeOrder);
  },

  async getById(orderId: string, userId: string, isAdmin: boolean) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: orderInclude
    });

    if (!order) throw new AppError(404, "Order not found");
    if (!isAdmin && order.userId !== userId) throw new AppError(403, "Access denied");

    return serializeOrder(order);
  },

  async updateStatus(orderId: string, status: OrderStatus) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError(404, "Order not found");

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: orderInclude
    });

    return {
      ...serializeOrder(updated),
      total: toNumber(updated.total)
    };
  }
};
