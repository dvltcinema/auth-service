import { Controller } from '@nestjs/common';
import { AccountService } from './account.service';
import type {
  ConfirmEmailChangeRequest,
  ConfirmEmailChangeResponse,
  GetAccountRequest,
  GetAccountResponse,
  InitEmailChangeRequest,
  InitEmailChangeResponse,
  InitPhoneChangeRequest,
  InitPhoneChangeResponse,
  ConfirmPhoneChangeRequest,
  ConfirmPhoneChangeResponse,
} from "@dvltcinema/contracts/gen/ts/account";
import { GrpcMethod } from "@nestjs/microservices";

@Controller()
export class AccountController {
  constructor(private readonly accountService: AccountService) {
  }

  @GrpcMethod("AccountService", "GetAccount")
  async getAccount(data: GetAccountRequest): Promise<GetAccountResponse> {
    return this.accountService.getAccount(data);
  }

  @GrpcMethod("AccountService", "InitEmailChange")
  async initEmailChange(data: InitEmailChangeRequest): Promise<InitEmailChangeResponse> {
    return this.accountService.initEmailChange(data);
  }

  @GrpcMethod("AccountService", "ConfirmEmailChange")
  async confirmEmailChange(data: ConfirmEmailChangeRequest): Promise<ConfirmEmailChangeResponse> {
    return this.accountService.confirmEmailChange(data);
  }

  @GrpcMethod("AccountService", "InitPhoneChange")
  async initPhoneChange(data: InitPhoneChangeRequest): Promise<InitPhoneChangeResponse> {
    return this.accountService.initPhoneChange(data);
  }

  @GrpcMethod("AccountService", "ConfirmPhoneChange")
  async confirmPhoneChange(data: ConfirmPhoneChangeRequest): Promise<ConfirmPhoneChangeResponse> {
    return this.accountService.confirmPhoneChange(data);
  }
}
