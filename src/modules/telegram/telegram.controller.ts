import { Controller } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { GrpcMethod } from "@nestjs/microservices";
import type {
  TelegramInitResponse,
  TelegramVerifyRequest,
  TelegramVerifyResponse,
  TelegramCompleteRequest,
  TelegramCompleteResponse,
  TelegramConsumeRequest,
  TelegramConsumeResponse
} from "@dvltcinema/contracts/gen/ts/auth";

@Controller()
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {
  }

  @GrpcMethod("AuthService", "TelegramInit")
  async getAuthUrl(): Promise<TelegramInitResponse> {
    return this.telegramService.getAuthUrl();
  }

  @GrpcMethod("AuthService", "TelegramVerify")
  async verify(data: TelegramVerifyRequest): Promise<TelegramVerifyResponse> {
    return this.telegramService.verify(data);
  }

  @GrpcMethod("AuthService", "TelegramComplete")
  async complete(data: TelegramCompleteRequest): Promise<TelegramCompleteResponse> {
    return this.telegramService.complete(data);
  }

  @GrpcMethod("AuthService", "TelegramConsume")
  async consumeSession(data: TelegramConsumeRequest): Promise<TelegramConsumeResponse> {
    return this.telegramService.consumeSession(data);
  }


}
