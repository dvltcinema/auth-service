import { Injectable } from '@nestjs/common';
import { RedisService } from "@/infrastructure/redis/redis.service";
import { createHash } from "node:crypto";
import { generateCode as genCode } from "patcode";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus } from "@dvltcinema/common";

@Injectable()
export class OtpService {
  constructor(private readonly redisService: RedisService) {
  }

  async send(identifier: string, type: "phone" | "email") {
    const { code, hash } = this.generateCode();

    await this.redisService.set(
      `otp:${type}:${identifier}`,
      hash, "EX",
      300
    );

    return code;
  }

  async verify(identifier: string, code: string, type: "phone" | "email") {
    const storedHash = await this.redisService.get(`otp:${type}:${identifier}`);
    if (!storedHash) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Invalid or expired code!"
      });
    }
    const incomingHash = createHash('sha256').update(code).digest('hex');
    if (storedHash !== incomingHash) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Invalid or expired code!"
      });
    }
    await this.redisService.del(`otp:${type}:${identifier}`);
  }

  private generateCode() {
    const code = genCode();
    const hash = createHash('sha256').update(code).digest('hex');
    return { code, hash };

  }
}
