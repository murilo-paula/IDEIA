import cookieParser from "cookie-parser";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { cleanupOpenApiDoc } from "nestjs-zod";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const webOrigin = configService.get<string>("WEB_ORIGIN") ?? "http://localhost:5173";

  app.enableCors({
    origin: webOrigin.split(",").map((origin) => origin.trim()).filter(Boolean),
    credentials: true,
  });

  app.use(
    cookieParser(configService.getOrThrow<string>("LIKE_COOKIE_SECRET")),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle("IDEIA API")
    .setDescription("API do mural digital colaborativo IDEIA")
    .setVersion("0.1.0")
    .addBearerAuth({ type: "http", scheme: "bearer", bearerFormat: "Token" })
    .build();
  const openApiDocument = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup("docs", app, cleanupOpenApiDoc(openApiDocument));

  const port = configService.getOrThrow<number>("PORT");

  await app.listen(port);
}

void bootstrap();
