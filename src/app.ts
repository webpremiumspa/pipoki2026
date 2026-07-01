import path from "node:path";
import ejs from "ejs";
import express, { type Express } from "express";
import helmet from "helmet";
import type { AppConfig } from "./config/environment.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { requestContext } from "./middleware/request-context.js";
import { createSiteRouter } from "./routes/site.routes.js";

export interface CreateAppOptions {
  config: AppConfig;
  runtimeRoot?: string;
}

export function createApp({ config, runtimeRoot = process.cwd() }: CreateAppOptions): Express {
  const app = express();
  const sourceRoot = path.join(runtimeRoot, "src");
  const viewsRoot = runtimeRoot.endsWith("dist")
    ? path.join(runtimeRoot, "views")
    : path.join(sourceRoot, "views");
  const publicRoot = runtimeRoot.endsWith("dist")
    ? path.join(runtimeRoot, "public")
    : path.join(sourceRoot, "public");

  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxyHops);
  app.set("view engine", "ejs");
  app.set("views", viewsRoot);
  app.engine("ejs", ejs.renderFile);
  app.locals.appVersion = config.appVersion;

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", "data:"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          frameAncestors: ["'none'"],
          formAction: ["'self'"]
        }
      },
      crossOriginEmbedderPolicy: false
    })
  );
  app.use(requestContext);
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb", parameterLimit: 50 }));
  app.use(
    "/assets",
    express.static(publicRoot, {
      etag: true,
      fallthrough: false,
      maxAge: config.nodeEnv === "production" ? "7d" : 0,
      immutable: config.nodeEnv === "production"
    })
  );

  app.use(createSiteRouter());
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
