import {
  StandardSchemaValidationPipe,
  type INestApplication,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import type { AddressInfo } from "node:net";
import { CommentsController } from "./comments/comments.controller";
import { CommentsService } from "./comments/comments.service";
import { IdeasController } from "./ideas/ideas.controller";
import { IdeasService } from "./ideas/ideas.service";

type JsonSchemaShape = {
  $ref?: string;
  properties?: Record<string, unknown>;
  required?: string[];
};

describe("Native Zod and OpenAPI integration", () => {
  let app: INestApplication;
  let baseUrl: string;
  let openApiDocument: ReturnType<typeof SwaggerModule.createDocument>;

  const ideasService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
  };
  const commentsService = {
    create: jest.fn(),
    findByIdeaId: jest.fn(),
  };

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [IdeasController, CommentsController],
      providers: [
        { provide: IdeasService, useValue: ideasService },
        { provide: CommentsService, useValue: commentsService },
      ],
    }).compile();

    app = testingModule.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());

    const swaggerConfig = new DocumentBuilder()
      .setTitle("IDEIA API test")
      .setVersion("0.1.0")
      .build();
    openApiDocument = SwaggerModule.createDocument(app, swaggerConfig);

    await app.listen(0, "127.0.0.1");
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("validates and transforms an idea request before calling the service", async () => {
    ideasService.create.mockImplementation(async (idea) => idea);

    const response = await fetch(`${baseUrl}/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "  Melhorar revisões  ",
        description: "  Adicionar uma checklist.  ",
        author: "  Murilo  ",
        tags: ["  NestJS   API ", "nestjs api", "Inovação"],
      }),
    });

    expect(response.status).toBe(201);
    expect(ideasService.create).toHaveBeenCalledWith({
      title: "Melhorar revisões",
      description: "Adicionar uma checklist.",
      author: "Murilo",
      tags: ["NestJS API", "Inovação"],
    });
  });

  it("rejects invalid input using the route's Zod schema", async () => {
    const response = await fetch(`${baseUrl}/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "   ",
        description: "Descrição válida",
        author: "Murilo",
      }),
    });

    expect(response.status).toBe(400);
    expect(ideasService.create).not.toHaveBeenCalled();
  });

  it("uses the same query schema for parsing and OpenAPI parameters", async () => {
    ideasService.findAll.mockResolvedValue({
      items: [],
      total: 0,
      limit: 10,
      offset: 5,
    });

    const response = await fetch(`${baseUrl}/ideas?limit=10&offset=5`);

    expect(response.status).toBe(200);
    expect(ideasService.findAll).toHaveBeenCalledWith({
      limit: 10,
      offset: 5,
      sort: "newest",
    });

    const ideaListPath = openApiDocument.paths["/ideas"] as {
      get?: { parameters?: Array<{ name?: string }> };
    };
    const parameterNames = ideaListPath.get?.parameters?.map(
      (parameter) => parameter.name,
    );
    expect(parameterNames).toEqual(
      expect.arrayContaining(["limit", "offset", "sort", "tag"]),
    );
  });

  it("documents idea request fields from the same Zod schema", () => {
    const ideaPath = openApiDocument.paths["/ideas"] as {
      post?: {
        requestBody?: {
          content?: Record<string, { schema?: JsonSchemaShape }>;
        };
      };
    };
    const requestSchema =
      ideaPath.post?.requestBody?.content?.["application/json"]?.schema;

    expect(requestSchema).toBeDefined();

    const referencedSchemaName = requestSchema?.$ref?.split("/").at(-1);
    const resolvedSchema = referencedSchemaName
      ? (openApiDocument.components?.schemas?.[
          referencedSchemaName
        ] as JsonSchemaShape)
      : requestSchema;

    expect(resolvedSchema?.properties).toHaveProperty("title");
    expect(resolvedSchema?.properties).toHaveProperty("description");
    expect(resolvedSchema?.properties).toHaveProperty("author");
    expect(resolvedSchema?.properties).toHaveProperty("tags");
  });
});
