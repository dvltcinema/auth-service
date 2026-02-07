import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { ConfigModule } from "@nestjs/config";
import { RedisModule } from './infrastructure/redis/redis.module';
import { OtpModule } from './modules/otp/otp.module';
import { databaseEvn, grpcEvn, redisEvn } from "@/config";

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true,
    load: [grpcEvn, databaseEvn, redisEvn]
  }), AuthModule, PrismaModule, RedisModule, OtpModule],
  controllers: [],
  providers: [],
})
export class AppModule {
}
