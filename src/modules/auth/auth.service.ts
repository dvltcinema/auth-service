import { Injectable } from '@nestjs/common';
import type { RefreshRequest, SendOtpRequest, VerifyOtpRequest } from "@dvltcinema/contracts/gen/ts/auth";
import { Account } from "@prisma/generated/client";
import { OtpService } from "@/modules/otp/otp.service";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus } from "@dvltcinema/common";
import { UserRepository } from "@/shared/repositories";
import { TokenService } from "@/modules/token/token.service";
import { MessagingService } from '@/infrastructure/messaging/messaging.service';
import { UsersClientGrpc } from "@/modules/users/users.grpc";
import { PinoLogger } from "nestjs-pino";

@Injectable()
export class AuthService {

  constructor(
    private readonly logger: PinoLogger,
    private readonly userRepository: UserRepository,
    private readonly otpService: OtpService,
    private readonly usersClient: UsersClientGrpc,
    private readonly tokenService: TokenService,
    private readonly messagingService: MessagingService,) {
    this.logger.setContext(AuthService.name);
  }

  async sendOtp(data: SendOtpRequest) {
    const { identifier, type } = data;

    this.logger.info(`Sending Otp request to ${identifier}, type: ${type}`);


    let account: Account | null;
    if (type === "phone") {
      account = await this.userRepository.findByPhone(identifier);
    } else {
      account = await this.userRepository.findByEmail(identifier);
    }
    if (!account) {
      this.logger.info(`Account not found, creating new account for ${identifier}`);
      account = await this.userRepository.create({
        email: type === "email" ? identifier : undefined,
        phone: type === "phone" ? identifier : undefined,
      });
    }

    const { code } = await this.otpService.send(identifier, type as "phone" | "email");

    await this.messagingService.otpRequested({
      identifier,
      type,
      code
    });

    this.logger.info(`OTP send successfully ot ${identifier}`);

    return { ok: true };

  }

  async verifyOtp(data: VerifyOtpRequest) {
    const { identifier, type, code } = data;

    this.logger.info(`OTP verification attempt: ${identifier}, code: ${code}`)

    await this.otpService.verify(identifier, code, type as "phone" | "email");

    let account: Account | null = null;
    if (type === "phone") {
      account = await this.userRepository.findByPhone(identifier);
    } else {
      account = await this.userRepository.findByEmail(identifier);
    }
    if (!account) {
      this.logger.info(`OTP verified but account not found: ${identifier}`);
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Account not found!",
      });
    }

    if (type === "phone" && !account.isPhoneVerified) {
      await this.userRepository.update(account.id, {
        isPhoneVerified: true,
      })
    }
    if (type === "email" && !account.isEmailVerified) {
      await this.userRepository.update(account.id, {
        isEmailVerified: true,
      })
    }

    this.usersClient.create({ id: account.id }).subscribe();

    this.logger.info(`OTP verified successfully for ${identifier}`);

    return this.tokenService.generateTokens(account.id);
  }

  async refresh(data: RefreshRequest) {
    const { refreshToken } = data;

    this.logger.info("Refresh token requested")

    const result = this.tokenService.verify(refreshToken);
    if (!result.valid) {
      this.logger.info(`Invalid refresh token; Reason: ${result.reason}`);
      throw new RpcException({
        code: RpcStatus.UNAUTHENTICATED,
        details: result.reason,
      })
    }

    this.logger.info(`Refresh token verified successfully for user: ${result.userId}`);

    return this.tokenService.generateTokens(result.userId ?? "");

  }
}
