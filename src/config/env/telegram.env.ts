import { registerAs } from "@nestjs/config";
import { validateEnv } from "@/shared/utils/env";
import * as process from "node:process";
import { TelegramValidator } from "@/config/validators";
import { TelegramConfig } from "@/config/interfaces/telegram.interface";

export const telegramEnv = registerAs<TelegramConfig>("telegram", () => {
  validateEnv(process.env, TelegramValidator);

  return {
    botId: process.env.TELEGRAM_BOT_ID ?? "",
    botToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
    botUsername: process.env.TELEGRAM_BOT_USERNAME ?? "",
    redirectOrigin: process.env.TELEGRAM_REDIRECT_ORIGIN ?? ""
  }
})