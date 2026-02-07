import type { GrpcConfig } from "@/config/interfaces/grpc.interface";
import type { DatabaseConfig } from "@/config/interfaces/database.inteface";
import { RedisConfig } from "@/config";

export interface AllConfigs {
  database: DatabaseConfig;
  grpc: GrpcConfig
  redis: RedisConfig;
}