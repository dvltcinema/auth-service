import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { OtpService } from "@/modules/otp/otp.service";
import { PassportModule } from "@dvltcinema/passport"
import { ConfigModule, ConfigService } from "@nestjs/config";
import { getPassportConfig } from "@/config";
import { UserRepository } from "@/shared/repositories";
import { TokenService } from "@/modules/token/token.service";
import { UsersModule } from "@/modules/users/users.module";

@Module({
  imports: [
    PassportModule.registerAsync({
      imports: [ConfigModule],
      useFactory: getPassportConfig,
      inject: [ConfigService],
    }), UsersModule
  ],
  controllers: [AuthController],
  providers: [AuthService, OtpService, UserRepository, TokenService],
})
export class AuthModule {
}
