import { Injectable } from '@nestjs/common';
import { AccountRepository } from "@/modules/account/account.repository";
import { RpcException } from "@nestjs/microservices";
import { convertEnum, RpcStatus } from "@dvltcinema/common";
import { Account } from "@prisma/generated/client";
import {
  GetAccountRequest,
  GetAccountResponse,
  InitEmailChangeRequest,
  ConfirmEmailChangeRequest,
  InitPhoneChangeRequest,
  ConfirmPhoneChangeRequest,
} from "@dvltcinema/contracts/gen/ts/account";
import { UserRepository } from "@/shared/repositories";
import { OtpService } from "@/modules/otp/otp.service";
import { MessagingService } from "@/infrastructure/messaging/messaging.service";

export enum Role {
  USER = 0,
  ADMIN = 1,
}

@Injectable()
export class AccountService {

  constructor(private readonly accountRepository: AccountRepository,
              private readonly userRepository: UserRepository,
              private readonly messagingService: MessagingService,
              private readonly otpService: OtpService) {
  }

  async getAccount(data: GetAccountRequest): Promise<GetAccountResponse> {
    const { id } = data;

    const account: Account | null = await this.accountRepository.findById(id);
    if (!account) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Account not found",
      })
    }
    return {
      id: account.id,
      email: account.email ?? "",
      phone: account.phone ?? "",
      isPhoneVerified: account.isPhoneVerified,
      isEmailVerified: account.isEmailVerified,
      role: convertEnum(Role, account.role)
    }
  }

  async initEmailChange(data: InitEmailChangeRequest) {
    const { email, userId } = data;
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new RpcException({
        code: RpcStatus.ALREADY_EXISTS,
        details: "Email already exist",
      });
    }

    const { code, hash } = await this.otpService.send(email, "email");

    await this.messagingService.emailChanged({
      email,
      code
    });

    await this.accountRepository.upsertPendingChange({
      accountId: userId,
      type: "email",
      value: email,
      hashCode: hash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    return { ok: true };
  }

  async confirmEmailChange(data: ConfirmEmailChangeRequest) {
    const { email, code, userId } = data;

    const pending = await this.accountRepository.findPendingChange(userId, "email");
    if (!pending) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "No pending request",
      })
    }
    if (pending.value !== email) {
      throw new RpcException({
        code: RpcStatus.INVALID_ARGUMENT,
        details: "Email mismatch",
      })
    }
    if (pending.expiresAt < new Date()) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Code expired",
      })
    }

    this.otpService.verify(pending.value, code, "email");

    await this.userRepository.update(userId, {
      email,
      isEmailVerified: true
    });

    await this.accountRepository.deletePendingChange(userId, "email");

    return { ok: true }
  }


  async initPhoneChange(data: InitPhoneChangeRequest) {
    const { phone, userId } = data;
    const existing = await this.userRepository.findByPhone(phone);
    if (existing) {
      throw new RpcException({
        code: RpcStatus.ALREADY_EXISTS,
        details: "Phone already exist",
      });
    }

    const { code, hash } = await this.otpService.send(phone, "phone");

    await this.messagingService.phoneChanged({
      code,
      phone
    });

    await this.accountRepository.upsertPendingChange({
      accountId: userId,
      type: "phone",
      value: phone,
      hashCode: hash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    return { ok: true };
  }

  async confirmPhoneChange(data: ConfirmPhoneChangeRequest) {
    const { phone, code, userId } = data;

    const pending = await this.accountRepository.findPendingChange(userId, "phone");
    if (!pending) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "No pending request",
      })
    }
    if (pending.value !== phone) {
      throw new RpcException({
        code: RpcStatus.INVALID_ARGUMENT,
        details: "Phone mismatch",
      })
    }
    if (pending.expiresAt < new Date()) {
      throw new RpcException({
        code: RpcStatus.NOT_FOUND,
        details: "Code expired",
      })
    }

    this.otpService.verify(pending.value, code, "phone");

    await this.userRepository.update(userId, {
      phone,
      isEmailVerified: true
    });

    await this.accountRepository.deletePendingChange(userId, "phone");

    return { ok: true }
  }
}
