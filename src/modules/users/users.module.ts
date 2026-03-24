import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ConfigService } from "@nestjs/config";

import { PROTO_PATHS } from "@dvltcinema/contracts";
import { UsersClientGrpc } from "@/modules/users/users.grpc";
import { AllConfigs } from "@/config";

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: "USERS_PACKAGE",
        useFactory: (configService: ConfigService<AllConfigs>) => ({
          transport: Transport.GRPC,
          options: {
            package: "users.v1",
            protoPath: PROTO_PATHS.USERS,
            url: configService.get("grpc.clients.users", { infer: true })
          }
        }),
        inject: [ConfigService]
      }
    ]),
  ],
  providers: [UsersClientGrpc],
  exports: [UsersClientGrpc],
})
export class UsersModule {
}
