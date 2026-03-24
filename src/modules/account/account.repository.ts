import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import type { Account, PendingContactChange } from "@prisma/generated/client";

@Injectable()
export class AccountRepository {

  constructor(private readonly prismaService: PrismaService) {
  }

  async findById(id: string): Promise<Account | null> {
    return this.prismaService.account.findUnique({ where: { id } });
  }

  async findPendingChange(accountId: string, type: "email" | "phone"): Promise<PendingContactChange | null> {
    return this.prismaService.pendingContactChange.findFirst({
      where: { accountId, type }
    });
  }

  async upsertPendingChange(data: {
    accountId: string,
    type: "email" | "phone",
    value: string,
    hashCode: string,
    expiresAt: Date,
  }): Promise<PendingContactChange> {
    return this.prismaService.pendingContactChange.upsert({
      where: {
        accountId_type: {
          accountId: data.accountId,
          type: data.type
        }
      },
      //@ts-ignore
      create: data,
      update: data,
    })
  }

  async deletePendingChange(accountId: string, type: "email" | "phone") {
    return this.prismaService.pendingContactChange.delete({
      where: {
        accountId_type: {
          accountId: accountId,
          type: type
        }
      },
    });
  }

}