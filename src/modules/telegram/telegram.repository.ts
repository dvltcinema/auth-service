import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import { Account } from "@prisma/generated/client";

@Injectable()
export class TelegramRepository {
  constructor(private readonly prismaService: PrismaService) {
  }

  async findByTelegramId(telegramId: string): Promise<Account | null> {
    return this.prismaService.account.findUnique({
      where: {
        telegramId
      }
    });
  }

}