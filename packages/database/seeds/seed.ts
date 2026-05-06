import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const catalog = [
  {
    category: "Celulares",
    products: [
      {
        name: "Smartphone Aurora X5 128GB",
        description: "Tela AMOLED de 6.5 polegadas, camera dupla, bateria para o dia todo e desbloqueio facial.",
        price: 1499.9,
        stock: 18,
        imageUrl: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Smartphone Max Pro 256GB",
        description: "Alto desempenho para jogos, fotos em alta resolucao e carregamento rapido USB-C.",
        price: 2299.9,
        stock: 9,
        imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Eletrodomesticos",
    products: [
      {
        name: "Geladeira Duplex Frost Free 375L",
        description: "Refrigerador duplex com prateleiras ajustaveis, freezer amplo e baixo consumo de energia.",
        price: 2899.0,
        stock: 7,
        imageUrl: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Lavadora Turbo 12kg",
        description: "Lavadora com ciclos rapidos, painel digital e cesto inox para roupas do dia a dia.",
        price: 1799.9,
        stock: 11,
        imageUrl: "https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Moveis",
    products: [
      {
        name: "Sofa Retratil Oslo 3 Lugares",
        description: "Sofa confortavel com assento retratil, encosto reclinavel e tecido suede macio.",
        price: 1299.9,
        stock: 6,
        imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Rack Home Chicago 180cm",
        description: "Rack para TVs grandes com portas, nichos decorativos e acabamento moderno.",
        price: 599.9,
        stock: 14,
        imageUrl: "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Informatica",
    products: [
      {
        name: "Notebook Work 15 Intel i5 16GB",
        description: "Notebook para trabalho e estudos com SSD de 512GB, tela Full HD e teclado numerico.",
        price: 3299.9,
        stock: 10,
        imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Monitor LED 27 Full HD",
        description: "Monitor de 27 polegadas com bordas finas, HDMI e modo conforto visual.",
        price: 899.9,
        stock: 21,
        imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "TV e Audio",
    products: [
      {
        name: "Smart TV Crystal 50 4K",
        description: "Smart TV 4K com HDR, apps de streaming, Wi-Fi integrado e controle por voz.",
        price: 2199.9,
        stock: 8,
        imageUrl: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Soundbar Cinema 2.1 Bluetooth",
        description: "Soundbar com subwoofer sem fio, Bluetooth e som potente para filmes e musicas.",
        price: 699.9,
        stock: 16,
        imageUrl: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Casa e Cozinha",
    products: [
      {
        name: "Air Fryer Family 5L",
        description: "Fritadeira sem oleo com cesto antiaderente, timer e controle de temperatura.",
        price: 349.9,
        stock: 24,
        imageUrl: "https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Jogo de Panelas Ceramic 5 Pecas",
        description: "Panelas com revestimento ceramico, cabos antitermicos e tampas de vidro.",
        price: 429.9,
        stock: 13,
        imageUrl: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Beleza e Saude",
    products: [
      {
        name: "Secador Pro Ion 2200W",
        description: "Secador com tecnologia ionica, jato frio e duas velocidades para finalizacao rapida.",
        price: 189.9,
        stock: 20,
        imageUrl: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Massageador Relax Portatil",
        description: "Massageador compacto com modos de vibracao para relaxamento em casa.",
        price: 129.9,
        stock: 17,
        imageUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Games",
    products: [
      {
        name: "Console PlayBox Series S",
        description: "Console compacto com controle sem fio, armazenamento SSD e biblioteca digital.",
        price: 2599.9,
        stock: 5,
        imageUrl: "https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Controle Gamer Wireless",
        description: "Controle sem fio com pegada ergonomica, vibracao dupla e bateria recarregavel.",
        price: 299.9,
        stock: 28,
        imageUrl: "https://images.unsplash.com/photo-1593118247619-e2d6f056869e?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Esporte e Lazer",
    products: [
      {
        name: "Bicicleta Urbana Aro 29",
        description: "Bike leve para passeios e trajetos urbanos, cambio de 21 marchas e freio a disco.",
        price: 1199.9,
        stock: 6,
        imageUrl: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Esteira Eletrica Compacta",
        description: "Esteira dobravel com painel digital, velocidades ajustaveis e suporte para celular.",
        price: 1899.9,
        stock: 4,
        imageUrl: "https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=900&q=80"
      }
    ]
  },
  {
    category: "Moda",
    products: [
      {
        name: "Tenis Casual Flex",
        description: "Tenis casual com solado confortavel, cabedal respiravel e visual para o dia a dia.",
        price: 199.9,
        stock: 30,
        imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80"
      },
      {
        name: "Mochila Executiva 25L",
        description: "Mochila resistente com compartimento para notebook, bolsos internos e alcas acolchoadas.",
        price: 159.9,
        stock: 22,
        imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80"
      }
    ]
  }
];

async function upsertProductByName(
  data: {
    name: string;
    description: string;
    price: number;
    stock: number;
    imageUrl: string;
    categoryId: string;
  }
) {
  const existing = await prisma.product.findFirst({
    where: { name: data.name }
  });

  if (existing) {
    return prisma.product.update({
      where: { id: existing.id },
      data
    });
  }

  return prisma.product.create({ data });
}

async function main() {
  const password = await bcrypt.hash("admin12345", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@shopflow.dev" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@shopflow.dev",
      password,
      role: "admin",
      cart: { create: {} }
    }
  });

  await prisma.cart.upsert({
    where: { userId: admin.id },
    update: {},
    create: { userId: admin.id }
  });

  for (const entry of catalog) {
    const category = await prisma.category.upsert({
      where: { name: entry.category },
      update: {},
      create: { name: entry.category }
    });

    for (const product of entry.products) {
      await upsertProductByName({
        ...product,
        categoryId: category.id
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
