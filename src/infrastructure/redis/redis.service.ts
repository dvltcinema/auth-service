import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from "ioredis";
import { ConfigService } from "@nestjs/config";
import { AllConfigs } from "@/config";

@Injectable()
export class RedisService extends Redis implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly configService: ConfigService<AllConfigs>) {
    super({
      password: configService.get("redis.password", { infer: true }),
      host: configService.get("redis.host", { infer: true }),
      port: configService.get("redis.port", { infer: true }),
      db: parseInt(configService.get("redis.db", {infer: true}) ?? "0"),
      maxRetriesPerRequest: 5,
      enableOfflineQueue: true,
    });
  }

  async onModuleDestroy() {
    this.logger.log("⚙️ Closing redis connection...");
    try {
      await this.quit();
      this.logger.log("✂️ Redis connection closed!");

    } catch (err) {
      this.logger.error(`🆘 Failed closing redis connection: `, err.message);
    }
  }

  async onModuleInit() {
    const start = Date.now();
    this.logger.log("🥁 Initializing redis connection...")

    this.on("connect", () => {
      this.logger.log("⚙️ Redis connecting...");
    });

    this.on("ready", () => {
      const end = Date.now() - start;
      this.logger.log(`🎯 Redis connected (time: ${end}ms)`);
    });

    this.on("error", (err) => {
      this.logger.error(`🆘 Failed redis connection: `, err.message);
    });

    this.on("close", () => {
      this.logger.warn("⌛️ Redis connection closed!");
    });

    this.on("reconnecting", () => {
      this.logger.log("Redis reconnecting...");
    })
  }

}
