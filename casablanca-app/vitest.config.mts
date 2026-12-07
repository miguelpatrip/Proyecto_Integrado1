import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: { JWT_SECRET: "clave-de-prueba-solo-para-tests-0123456789abcdef" },
  },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
