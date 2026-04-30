# Shop Flow

Monorepo for the Shop Flow API and web storefront.

## Structure

```text
shop-flow/
├─ apps/
│  ├─ api/
│  │  ├─ src/
│  │  │  ├─ modules/
│  │  │  ├─ middlewares/
│  │  │  ├─ config/
│  │  │  ├─ lib/
│  │  │  ├─ types/
│  │  │  └─ utils/
│  │  ├─ tests/
│  │  └─ package.json
│  └─ web/
│     ├─ src/
│     │  ├─ app/
│     │  ├─ components/
│     │  ├─ features/
│     │  ├─ hooks/
│     │  ├─ lib/
│     │  ├─ services/
│     │  ├─ stores/
│     │  └─ types/
│     └─ package.json
└─ packages/
   ├─ database/
   │  ├─ migrations/
   │  ├─ seeds/
   │  └─ schema.prisma
   └─ shared/
      └─ src/
```

TypeScript backend for e-commerce with JWT authentication, PostgreSQL, Prisma, persisted cart, orders, and S3 image uploads.

## Stack

- Node.js + Express + TypeScript
- PostgreSQL + Prisma
- JWT + refresh token
- Zod for validation
- AWS S3 for images
- Swagger at `/docs`

## Running Locally

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
npm install
docker compose up -d postgres
npm run prisma:migrate
npm run seed
npm run dev:api
```

The API runs at `http://localhost:3333`.
The web app runs at `http://localhost:3000` with `npm run dev:web`.

The seed creates an initial admin:

- email: `admin@shopflow.dev`
- password: `admin12345`

## Docker Compose

```bash
docker compose up --build
```

## Main Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /products`
- `GET /products/:id`
- `POST /products` admin
- `PATCH /products/:id` admin
- `DELETE /products/:id` admin
- `GET /categories`
- `POST /categories` admin
- `PATCH /categories/:id` admin
- `DELETE /categories/:id` admin
- `GET /cart`
- `POST /cart/items`
- `PATCH /cart/items/:productId`
- `DELETE /cart/items/:productId`
- `POST /orders`
- `GET /orders`
- `GET /orders/:id`
- `PATCH /orders/:id/status` admin
- `POST /uploads/products/image` admin

## Implemented Rules

- Passwords are hashed with bcrypt.
- Cart is created during registration/login.
- Cart is persisted in PostgreSQL.
- A product is not duplicated in the cart; quantities are added.
- Checkout only runs when the cart is not empty.
- Stock is validated when adding/updating cart items and during checkout.
- Stock is reduced when an order is created.
- Regular users only see their own orders; admins can list all orders with `GET /orders?all=true`.

## Tests

```bash
npm run test:api
```
