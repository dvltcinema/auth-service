import { Injectable } from '@nestjs/common';
import type { SendOtpRequest, VerifyOtpRequest } from "@dvltcinema/contracts/gen/auth";
import { AuthRepository } from "@/modules/auth/auth.repository";
import { Account } from "@prisma/generated/client";
import { OtpService } from "@/modules/otp/otp.service";
import { RpcException } from "@nestjs/microservices";
import { RpcStatus } from "@dvltcinema/common";

@Injectable()
export class AuthService {
  constructor(private readonly authRepository: AuthRepository,
              private readonly otpService: OtpService,) {
  }

  async sendOtp(data: SendOtpRequest) {
    const { identifier, type } = data;
    let account: Account | null;
    if (type === "phone") {
      account = await this.authRepository.findByPhone(identifier);
    } else {
      account = await this.authRepository.findByEmail(identifier);
    }
    if (!account) {
      account = await this.authRepository.createAccount({
        email: type === "email" ? identifier : undefined,
        phone: type === "phone" ? identifier : undefined,
      });
    }

    const code = await this.otpService.send(identifier, type as "phone" | "email");

    console.debug("CODE: ", code);
    return { ok: true };

  }

  async verifyOtp(data: VerifyOtpRequest) {
    const { identifier, type, code } = data;

    await this.otpService.verify(identifier, code, type as "phone" | "email");

    let account: Account | null = null;
    if (type === "phone") {
      account = await this.authRepository.findByPhone(identifier);
    } else {
      account = await this.authRepository.findByEmail(identifier);
    }
    if (!account) throw new RpcException({
      code: RpcStatus.NOT_FOUND,
      details: "Account not found!",
    });

    if (type === "phone" && !account.isPhoneVerified) {
      await this.authRepository.update(account.id, {
        isPhoneVerified: true,
      })
    }
    if (type === "email" && !account.isEmailVerified) {
      await this.authRepository.update(account.id, {
        isEmailVerified: true,
      })
    }

    return {
      accessToken: "123456",
      refreshToken: "123456",
    }

  }
}
