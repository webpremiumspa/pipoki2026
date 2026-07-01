import { Router } from "express";

export function createSiteRouter(): Router {
  const router = Router();

  router.get("/", (_request, response) => {
    response.render("home", {
      pageTitle: "Pipoki",
      appVersion: response.app.locals.appVersion
    });
  });

  router.get("/health", (_request, response) => {
    response.setHeader("cache-control", "no-store");
    response.json({
      status: "ok",
      service: "pipoki-store",
      version: response.app.locals.appVersion
    });
  });

  return router;
}

