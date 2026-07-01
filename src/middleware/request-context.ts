import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const REQUEST_ID_PATTERN = /^[a-zA-Z0-9_-]{8,80}$/;

export function requestContext(request: Request, response: Response, next: NextFunction): void {
  const providedId = request.get("x-request-id");
  const requestId = providedId && REQUEST_ID_PATTERN.test(providedId) ? providedId : randomUUID();

  response.locals.requestId = requestId;
  response.setHeader("x-request-id", requestId);

  const startedAt = performance.now();

  response.on("finish", () => {
    const entry = {
      level: "info",
      event: "http_request",
      requestId,
      method: request.method,
      path: request.path,
      status: response.statusCode,
      durationMs: Math.round((performance.now() - startedAt) * 100) / 100
    };

    console.info(JSON.stringify(entry));
  });

  next();
}

