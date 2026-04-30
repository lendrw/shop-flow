import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/shop_flow_test?schema=public",
      JWT_ACCESS_SECRET: "test-access-secret-123",
      JWT_REFRESH_SECRET: "test-refresh-secret-123"
    }
  }
});
