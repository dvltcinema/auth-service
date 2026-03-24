import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { ConfigModule } from "@nestjs/config";
import { RedisModule } from './infrastructure/redis/redis.module';
import { OtpModule } from './modules/otp/otp.module';
import { databaseEvn, grpcEvn, redisEvn, passportEvn, telegramEnv, rmqEnv } from "@/config";
import { AccountModule } from './modules/account/account.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { TokenModule } from './modules/token/token.module';
import { MessagingModule } from './infrastructure/messaging/messaging.module';
import { UsersModule } from "@/modules/users/users.module";
import * as process from "node:process";
import { ObservabilityModule } from "@/observability/observability.module";
import { LoggerModule } from "nestjs-pino";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `.env.${process.env.NODE_ENV}.local`,
        `.env.${process.env.NODE_ENV}`,
        ".env"
      ],
      load: [grpcEvn, databaseEvn, redisEvn, passportEvn, telegramEnv, rmqEnv]
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL,
        transport:{
          target: 'pino/file',
          options: {
            destination: '/var/log/services/auth/auth.log',
            mkdir: true,
          }
        },
        messageKey: 'msg',
        customProps: () => ({
          service: 'auth-service'
        })
      }

    }),
    AuthModule, PrismaModule, RedisModule, OtpModule, AccountModule, TelegramModule, TokenModule, MessagingModule, UsersModule, ObservabilityModule],
  controllers: [],
  providers: [],
})
export class AppModule {
}
