# Shop Flow API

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
npm install
docker compose up -d postgres
npm run prisma:migrate
npx prisma db seed
npm run dev
```

The API runs at `http://localhost:3333`.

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
npm test
```
