import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { PassportModule } from "@dvltcinema/passport";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { getPassportConfig } from "@/config";

@Module({
  imports: [
    PassportModule.registerAsync({
      imports: [ConfigModule],
      useFactory: getPassportConfig,
      inject: [ConfigService],
    })
  ],
  providers: [TokenService],
  exports: [TokenService]
})
export class TokenModule {}
