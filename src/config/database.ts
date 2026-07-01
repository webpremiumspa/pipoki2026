import { z } from "zod";

const databaseEnvironmentSchema = z.object({
  DB_HOST: z.string().trim().min(1).max(255),
  DB_PORT: z.coerce.number().int().min(1).max(65_535).default(3306),
  DB_NAME: z.string().trim().regex(/^[a-zA-Z0-9_]+$/, "contiene caracteres no permitidos"),
  DB_USER: z.string().trim().min(1).max(128),
  DB_PASSWORD: z.string().min(1, "es obligatoria"),
  DB_CONNECTION_LIMIT: z.coerce.number().int().min(1).max(20).default(5),
  DB_SSL_MODE: z.enum(["disabled", "required"]).default("disabled")
});

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  connectionLimit: number;
  sslMode: "disabled" | "required";
}

export function loadDatabaseConfig(
  source: NodeJS.ProcessEnv = process.env
): DatabaseConfig {
  const parsed = databaseEnvironmentSchema.safeParse(source);

  if (!parsed.success) {
    const messages = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Configuración de MariaDB inválida: ${messages}`);
  }

  return {
    host: parsed.data.DB_HOST,
    port: parsed.data.DB_PORT,
    database: parsed.data.DB_NAME,
    user: parsed.data.DB_USER,
    password: parsed.data.DB_PASSWORD,
    connectionLimit: parsed.data.DB_CONNECTION_LIMIT,
    sslMode: parsed.data.DB_SSL_MODE
  };
}

