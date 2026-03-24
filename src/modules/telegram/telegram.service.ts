import { Injectable } from '@nestjs/common';
import { ConfigService } from "@nestjs/config";
import { AllConfigs } from "@/config";
import type {
  TelegramCompleteRequest,
  TelegramConsumeRequest,
  TelegramVerifyRequest
} from "@dvltcinema/contracts/gen/ts/auth";
import { TelegramRepository } from "@/modules/telegram/telegram.repository";
import { randomBytes } from "crypto"
import { RedisService } from "@/infrastructure/redis/redis.service";
import { TokenService } from "@/modules/token/token.service";
import { createHash, createHmac } from "node:crypto";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus } from "@dvltcinema/common";
import { UserRepository } from "@/shared/repositories";
import { UsersClientGrpc } from "@/modules/users/users.grpc";

@Injectable()
export class TelegramService {
  private readonly BOT_ID: string;
  private readonly BOT_TOKEN: string;
  private readonly BOT_USERNAME: string;
  private readonly REDIRECT_ORIGIN: string;

  constructor(private readonly configService: ConfigService<AllConfigs>,
              private readonly telegramRepository: TelegramRepository,
              private readonly userRepository: UserRepository,
              private readonly redisService: RedisService,
              private readonly tokenService: TokenService,
              private readonly usersClient: UsersClientGrpc) {
    this.BOT_ID = configService.get("telegram.botId", { infer: true }) ?? "";
    this.BOT_TOKEN = configService.get("telegram.botToken", { infer: true }) ?? "";
    this.BOT_USERNAME = configService.get("telegram.botUsername", { infer: true }) ?? "";
    this.REDIRECT_ORIGIN = configService.get("telegram.redirectOrigin", { infer: true }) ?? "";
  }

  getAuthUrl() {
    const url = new URL("https://oauth.telegram.org/auth");

    url.searchParams.append("bot_id", this.BOT_ID);
    url.searchParams.append("origin", this.REDIRECT_ORIGIN);
    url.searchParams.append("request_access", "write");
    url.searchParams.append("return_to", this.REDIRECT_ORIGIN);

    return { url: url.href };
  }

  async verify(data: TelegramVerifyRequest) {

    const isValid = this.checkTelegramAuth(data.query);
    if (!isValid) {
      throw new RpcException({
        code: RpcStatus.UNAUTHENTICATED,
        details: "Invalid Telegram signature"
      })
    }

    const telegramId = data.query.id;

    const exists = await this.telegramRepository.findByTelegramId(telegramId);
    if (exists && exists.phone) {
      return this.tokenService.generateTokens(exists.id);
    }
    if (!exists) {
      throw new RpcException({
        code: RpcStatus.UNAUTHENTICATED,
        details: "Invalid Telegram signature"
      })
    }
    this.usersClient.create({ id: exists.id }).subscribe();

    const sessionId = randomBytes(16).toString("hex");

    this.redisService.set(
      `telegram_session: ${sessionId}`,
      JSON.stringify({ telegramId, username: data.query.username }),
      "EX",
      300
    );

    return { url: `https://t.me/${this.BOT_USERNAME}?start=${sessionId}` };
  }

  async complete(data: TelegramCompleteRequest) {
    const { sessionId, phone } = data;
    const raw = await this.redisService.get(`telegram_session:${sessionId}`);
    if (!raw) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "No Telegram session found"
      })
    }
    const { telegramId } = JSON.parse(raw);

    let user = await this.userRepository.findByPhone(phone);
    if (!user) {
      user = await this.userRepository.create({ phone });
    }

    await this.userRepository.update(user.id, {
      telegramId,
      isPhoneVerified: true,
    });

    const tokens = this.tokenService.generateTokens(user.id);

    await this.redisService.set(`telegram_tokens:${sessionId}`, JSON.stringify(tokens), "EX", 120);
    await this.redisService.del(`telegram_session:${sessionId}`);

    return { sessionId };
  }

  async consumeSession(data: TelegramConsumeRequest) {
    const { sessionId } = data;

    const raw = await this.redisService.get(`telegram_tokens:${sessionId}`);
    if (!raw) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "No Telegram session found"
      })
    }

    const tokens = JSON.parse(raw);

    await this.redisService.del(`telegram_tokens:${sessionId}`);

    return tokens;
  }

  private checkTelegramAuth(query: Record<string, string>) {
    const hash = query.hash;
    if (!hash) return false;

    const dataCheckArr = Object.keys(query).filter(k => k !== "hash")
      .sort()
      .map(k => `${k}=${query[k]}`);
    const dataCheckString = dataCheckArr.join("\n");
    const secretKey = createHash("sha256").update(`${this.BOT_ID}:${this.BOT_TOKEN}`).digest();
    const hmac = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

    return hmac === hash;

  }


}
