export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Shop Flow API",
    version: "0.1.0"
  },
  servers: [{ url: "http://localhost:3333" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    }
  },
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        responses: { "200": { description: "API online" } }
      }
    },
    "/auth/register": {
      post: {
        summary: "Register user",
        responses: { "201": { description: "User created and authenticated" } }
      }
    },
    "/auth/login": {
      post: {
        summary: "Login with email and password",
        responses: { "200": { description: "JWT tokens issued" } }
      }
    },
    "/auth/refresh": {
      post: {
        summary: "Refresh tokens",
        responses: { "200": { description: "Tokens refreshed" } }
      }
    },
    "/products": {
      get: {
        summary: "List products with search, filters, and pagination",
        responses: { "200": { description: "Paginated list" } }
      },
      post: {
        summary: "Create product",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Product created" } }
      }
    },
    "/products/{id}": {
      get: {
        summary: "Product details",
        responses: { "200": { description: "Product" } }
      },
      patch: {
        summary: "Update product",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Product updated" } }
      },
      delete: {
        summary: "Remove product",
        security: [{ bearerAuth: [] }],
        responses: { "204": { description: "Product removed" } }
      }
    },
    "/categories": {
      get: { summary: "List categories", responses: { "200": { description: "Categories" } } },
      post: {
        summary: "Create category",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Category created" } }
      }
    },
    "/cart": {
      get: {
        summary: "List authenticated user's cart",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Cart" } }
      }
    },
    "/cart/items": {
      post: {
        summary: "Add item to cart",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Cart updated" } }
      }
    },
    "/orders": {
      post: {
        summary: "Create order from cart",
        security: [{ bearerAuth: [] }],
        responses: { "201": { description: "Order created" } }
      },
      get: {
        summary: "List user's orders. Admins can use ?all=true",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Orders" } }
      }
    }
  }
};
