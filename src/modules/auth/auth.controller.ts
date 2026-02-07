import { Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { GrpcMethod } from "@nestjs/microservices";
import type { SendOtpRequest, SendOtpResponse, VerifyOtpResponse, VerifyOtpRequest } from "@dvltcinema/contracts/gen/auth";

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {
  }

  @GrpcMethod("AuthService", "SendOtp")
  async sendOtp(data: SendOtpRequest): Promise<SendOtpResponse> {
       return this.authService.sendOtp(data);
  }

  @GrpcMethod("AuthService", "VerifyOtp")
  async verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    return this.authService.verifyOtp(data);
  }
}
