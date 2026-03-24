import { Module } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { TelegramController } from './telegram.controller';
import { TelegramRepository } from "@/modules/telegram/telegram.repository";
import { TokenService } from "@/modules/token/token.service";
import { UserRepository } from "@/shared/repositories";
import { UsersModule } from "@/modules/users/users.module";

@Module({
  imports: [UsersModule],
  controllers: [TelegramController],
  providers: [TelegramService, TelegramRepository, TokenService, UserRepository],
})
export class TelegramModule {
}
