import { registerAs } from "@nestjs/config";
import type { GrpcConfig } from "@/config/interfaces";
import { validateEnv } from "@/shared/utils/env";
import * as process from "node:process";
import { GrpcValidator } from "@/config/validators";

export const grpcEvn = registerAs<GrpcConfig>("grpc", () => {
  validateEnv(process.env, GrpcValidator);

  return {
    host: process.env.GRPC_HOST ?? "localhost",
    port: parseInt(process.env.GRPC_PORT ?? ""),
    clients: {
      users: process.env.USERS_GRPC_URL ?? ""
    }
  }
})