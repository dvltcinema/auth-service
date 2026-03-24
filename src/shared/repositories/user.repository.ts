import { Injectable } from "@nestjs/common";
import { Account } from "@prisma/generated/client";
import { PrismaService } from "@/infrastructure/prisma/prisma.service";
import { AccountCreateInput, AccountUpdateInput } from "@prisma/generated/models/Account";

@Injectable()
export class UserRepository {


  constructor(private readonly prismaService: PrismaService) {
  }

  async findByPhone(phone: string): Promise<Account | null> {
    return this.prismaService.account.findUnique({ where: { phone } });
  }

  async findByEmail(email: string): Promise<Account | null> {
    return this.prismaService.account.findUnique({ where: { email } });
  }

  async update(id: string, data: AccountUpdateInput):Promise<Account> {
    return this.prismaService.account.update({ where: { id }, data });
  }

  async create(data: AccountCreateInput): Promise<Account> {
    return this.prismaService.account.create({ data });
  }

}