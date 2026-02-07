import { ClassConstructor, plainToClass } from "class-transformer";
import { validateSync } from "class-validator";

export function validateEnv<T extends object>(config: Record<string, string | undefined>, envVariablesClass: ClassConstructor<T>) {
  const validatedConfig = plainToClass(envVariablesClass, config, {
    enableImplicitConversion: true, // convert strings to number
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false, //throw exception if variable in env file skipped(true)
  });
  if (errors.length > 0) {
    const errMessage = errors.map((error) => {
      return `\n
    Error in ${error.property}: \n +${Object.entries(error.constraints ?? []).map((key, value) => `+ ${key}: ${value}`).join("\n")}`
    }).join('\n');
    console.error(`\n${errors.toString()}`);
    throw new Error(errMessage);
  }
  return validatedConfig;
}