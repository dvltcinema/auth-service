import { registerAs } from "@nestjs/config";
import { validateEnv } from "@/shared/utils/env";
import * as process from "node:process";
import { PassportConfig } from "@/config/interfaces/passport.interface";
import { PassportValidator } from "@/config/validators";

export const passportEvn = registerAs<PassportConfig>("passport", () => {
  validateEnv(process.env, PassportValidator);

  return {
    secretKey: process.env.PASSPORT_SECRET_KEY ?? "",
    accessTtl: parseInt(process.env.PASSPORT_ACCESS_TTL ?? "0"),
    refreshTtl: parseInt(process.env.PASSPORT_REFRESH_TTL ?? "0"),
  }
})