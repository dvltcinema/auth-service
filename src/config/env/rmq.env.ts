import { registerAs } from "@nestjs/config";
import { validateEnv } from "@/shared/utils/env";
import * as process from "node:process";
import { RmqValidator } from "@/config/validators";
import { RmqConfig } from "@/config/interfaces/rmq.interface";

export const rmqEnv = registerAs<RmqConfig>("rmq", () => {
  validateEnv(process.env, RmqValidator);

  return {
    url: process.env.RMQ_URL ?? "",
  }
})