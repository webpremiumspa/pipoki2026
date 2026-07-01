import type { NextFunction, Request, Response } from "express";

export function notFoundHandler(request: Request, response: Response): void {
  response.status(404).render("errors/404", {
    pageTitle: "Página no encontrada",
    requestId: response.locals.requestId
  });
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction
): void {
  const requestId = String(response.locals.requestId ?? "unknown");

  console.error(
    JSON.stringify({
      level: "error",
      event: "unhandled_error",
      requestId,
      errorName: error instanceof Error ? error.name : "UnknownError"
    })
  );

  if (response.headersSent) {
    next(error);
    return;
  }

  response.status(500).render("errors/500", {
    pageTitle: "Error interno",
    requestId
  });
}
