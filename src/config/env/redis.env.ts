import { registerAs } from "@nestjs/config";
import { validateEnv } from "@/shared/utils/env";
import * as process from "node:process";
import { RedisValidator } from "@/config/validators";
import { RedisConfig } from "@/config/interfaces/redis.interface";

export const redisEvn = registerAs<RedisConfig>("redis", () => {
  validateEnv(process.env, RedisValidator);

  return {
    user: process.env.REDIS_USER ?? "",
    password: process.env.REDIS_PASSWORD ?? "",
    host: process.env.DATABREDIS ?? "localhost",
    port: parseInt(process.env.REDIS_PORT ?? ""),
    db: parseInt(process.env.REDIS_DB ?? "0"),
  }
})