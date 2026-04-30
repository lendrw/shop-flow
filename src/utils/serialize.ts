import { Prisma } from "@prisma/client";

export function toNumber(value: Prisma.Decimal | number) {
  return Number(value);
}

export function serializeProduct<T extends { price: Prisma.Decimal }>(product: T) {
  return { ...product, price: toNumber(product.price) };
}

export function serializeOrder<T extends { total: Prisma.Decimal; items?: Array<{ price: Prisma.Decimal }> }>(
  order: T
) {
  return {
    ...order,
    total: toNumber(order.total),
    items: order.items?.map((item) => ({ ...item, price: toNumber(item.price) }))
  };
}
