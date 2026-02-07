import { registerAs } from "@nestjs/config";
import type { DatabaseConfig } from "@/config/interfaces";
import { validateEnv } from "@/shared/utils/env";
import * as process from "node:process";
import { DatabaseValidator } from "@/config/validators";

export const databaseEvn = registerAs<DatabaseConfig>("database", () => {
  validateEnv(process.env, DatabaseValidator);

  return {
    user: process.env.DATABASE_USER ?? "",
    password: process.env.DATABASE_PASSWORD ?? "",
    host: process.env.DATABASE_HOST ?? "localhost",
    port: parseInt(process.env.DATABASE_PORT ?? ""),
    name: process.env.DATABASE_NAME ?? "",
  }
})