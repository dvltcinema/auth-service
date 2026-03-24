import type { GrpcConfig } from "@/config/interfaces/grpc.interface";
import type { DatabaseConfig } from "@/config/interfaces/database.inteface";
import type { RedisConfig } from "@/config";
import type { PassportConfig } from "@/config/interfaces/passport.interface";
import { TelegramConfig } from "@/config/interfaces/telegram.interface";
import { RmqConfig } from "@/config/interfaces/rmq.interface";

export interface AllConfigs {
  database: DatabaseConfig;
  grpc: GrpcConfig
  redis: RedisConfig;
  passport: PassportConfig;
  telegram: TelegramConfig;
  rmq: RmqConfig;
}