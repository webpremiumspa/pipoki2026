interface DatabaseLikeError {
  code?: unknown;
  errno?: unknown;
  sqlState?: unknown;
}

export function describeDatabaseError(error: unknown): Record<string, unknown> {
  const candidate = error as DatabaseLikeError;
  const safeConfigurationMessage =
    error instanceof Error && error.message.startsWith("Configuración de MariaDB inválida:")
      ? error.message
      : undefined;

  return {
    errorName: error instanceof Error ? error.name : "UnknownError",
    message: safeConfigurationMessage,
    code: typeof candidate?.code === "string" ? candidate.code : undefined,
    errno: typeof candidate?.errno === "number" ? candidate.errno : undefined,
    sqlState: typeof candidate?.sqlState === "string" ? candidate.sqlState : undefined
  };
}
