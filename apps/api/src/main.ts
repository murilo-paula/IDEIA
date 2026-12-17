import cookieParser from "cookie-parser";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { cleanupOpenApiDoc } from "nestjs-zod";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  const swaggerConfig = new DocumentBuilder()
    .setTitle("IDEIA API")
    .setDescription("API do mural digital colaborativo IDEIA")
    .setVersion("0.1.0")
    .build();
  const openApiDocument = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup(
    "api/docs",
    app,
    cleanupOpenApiDoc(openApiDocument),
  );

  const configService = app.get(ConfigService);
  const port = configService.getOrThrow<number>("PORT");

  await app.listen(port);
}

void bootstrap();
