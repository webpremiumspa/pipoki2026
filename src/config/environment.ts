import { z } from "zod";

const environmentSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    APP_URL: z.url().default("http://localhost:3000"),
    PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
    APP_VERSION: z.string().trim().min(1).max(50).default("0.1.0")
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === "production" && !value.APP_URL.startsWith("https://")) {
      context.addIssue({
        code: "custom",
        path: ["APP_URL"],
        message: "APP_URL debe usar HTTPS en producción"
      });
    }

    if (value.NODE_ENV === "production" && value.TRUST_PROXY_HOPS === 0) {
      context.addIssue({
        code: "custom",
        path: ["TRUST_PROXY_HOPS"],
        message: "TRUST_PROXY_HOPS debe configurarse detrás de cPanel/Passenger"
      });
    }
  });

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  appUrl: string;
  port: number;
  trustProxyHops: number;
  appVersion: string;
}

export function loadEnvironment(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = environmentSchema.safeParse(source);

  if (!parsed.success) {
    const messages = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");

    throw new Error(`Configuración de entorno inválida: ${messages}`);
  }

  return {
    nodeEnv: parsed.data.NODE_ENV,
    appUrl: parsed.data.APP_URL,
    port: parsed.data.PORT,
    trustProxyHops: parsed.data.TRUST_PROXY_HOPS,
    appVersion: parsed.data.APP_VERSION
  };
}

