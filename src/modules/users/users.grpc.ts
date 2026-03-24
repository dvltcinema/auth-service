import { Inject, Injectable, OnModuleInit } from "@nestjs/common";
import type {
  UserServiceClient,
  CreateUserRequest
} from "@dvltcinema/contracts/gen/ts/users"
import type { ClientGrpc } from "@nestjs/microservices";

@Injectable()
export class UsersClientGrpc implements OnModuleInit {
  private userService: UserServiceClient;

  constructor(@Inject("USERS_PACKAGE") private readonly client: ClientGrpc) {
  }

  onModuleInit() {
    this.userService = this.client.getService<UserServiceClient>("UserService");
  }

  create(request: CreateUserRequest) {
    return this.userService.getMe(request);
  }

}