import type { Prisma } from "@prisma/client";
import { prisma } from "../../../shared/providers/prisma.js";

export const productRepository = {
  findMany(args: Prisma.ProductFindManyArgs) {
    return prisma.product.findMany(args);
  },

  count(where: Prisma.ProductWhereInput) {
    return prisma.product.count({ where });
  },

  findById(id: string) {
    return prisma.product.findUnique({
      where: { id },
      include: { category: true }
    });
  },

  create(data: Prisma.ProductUncheckedCreateInput) {
    return prisma.product.create({ data, include: { category: true } });
  },

  update(id: string, data: Prisma.ProductUncheckedUpdateInput) {
    return prisma.product.update({ where: { id }, data, include: { category: true } });
  },

  delete(id: string) {
    return prisma.product.delete({ where: { id } });
  }
};
