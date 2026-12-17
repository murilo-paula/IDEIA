import {
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { Model, Types } from "mongoose";
import { CreateIdeaSchema } from "./dto/create-idea.dto";
import { ListIdeasQuerySchema } from "./dto/list-ideas-query.dto";
import { Idea, IdeaDocument } from "./idea.schema";
import { IdeasService } from "./ideas.service";
import { IdeaLike } from "../likes/like.schema";

const ideaId = "64f1a3b2c4d5e6f708192a3b";
const createdAt = new Date("2026-01-01T10:00:00.000Z");
const updatedAt = new Date("2026-01-01T10:00:00.000Z");

function makeIdea(overrides: Partial<IdeaDocument> = {}) {
  return {
    _id: new Types.ObjectId(ideaId),
    title: "Uma ideia",
    description: "Descrição da ideia.",
    author: "Murilo",
    tags: ["NestJS"],
    createdAt,
    updatedAt,
    ...overrides,
  } as IdeaDocument;
}

describe("IdeasService", () => {
  let service: IdeasService;
  let ideaModel: {
    create: jest.Mock;
    findById: jest.Mock;
    find: jest.Mock;
    countDocuments: jest.Mock;
  };
  let likeModel: {
    aggregate: jest.Mock;
    countDocuments: jest.Mock;
  };

  beforeEach(() => {
    ideaModel = {
      create: jest.fn(),
      findById: jest.fn(),
      find: jest.fn(),
      countDocuments: jest.fn(),
    };
    likeModel = {
      aggregate: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      }),
      countDocuments: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(0),
      }),
    };
    service = new IdeasService(
      ideaModel as unknown as Model<Idea>,
      likeModel as unknown as Model<IdeaLike>,
    );
  });

  it("creates an idea with an initial like count of zero", async () => {
    const createIdeaDto = CreateIdeaSchema.parse({
      title: "Criar documentação interna",
      description: "Centralizar as decisões importantes do time.",
      author: "Murilo",
    });
    const idea = makeIdea({ ...createIdeaDto });
    ideaModel.create.mockResolvedValue(idea);

    await expect(service.create(createIdeaDto)).resolves.toEqual({
      _id: idea._id,
      title: idea.title,
      description: idea.description,
      author: idea.author,
      tags: [],
      createdAt,
      updatedAt,
      likesCount: 0,
    });
    expect(ideaModel.create).toHaveBeenCalledWith(createIdeaDto);
  });

  it("lists ideas newest first and returns like counts with pagination", async () => {
    const query = ListIdeasQuerySchema.parse({ limit: "10", offset: "20" });
    const idea = makeIdea();
    const pageQuery = {
      sort: jest.fn(),
      skip: jest.fn(),
      limit: jest.fn(),
      exec: jest.fn().mockResolvedValue([idea]),
    };
    pageQuery.sort.mockReturnValue(pageQuery);
    pageQuery.skip.mockReturnValue(pageQuery);
    pageQuery.limit.mockReturnValue(pageQuery);
    ideaModel.find.mockReturnValue(pageQuery);
    ideaModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(31),
    });
    likeModel.aggregate.mockReturnValue({
      exec: jest.fn().mockResolvedValue([{ _id: idea._id, count: 4 }]),
    });

    await expect(service.findAll(query)).resolves.toEqual({
      items: [
        {
          _id: idea._id,
          title: idea.title,
          description: idea.description,
          author: idea.author,
          tags: idea.tags,
          createdAt,
          updatedAt,
          likesCount: 4,
        },
      ],
      total: 31,
      limit: 10,
      offset: 20,
    });
    expect(ideaModel.find).toHaveBeenCalledWith({});
    expect(pageQuery.sort).toHaveBeenCalledWith({ createdAt: -1, _id: -1 });
    expect(pageQuery.skip).toHaveBeenCalledWith(20);
    expect(pageQuery.limit).toHaveBeenCalledWith(10);
  });

  it("sorts ideas from oldest to newest when requested", async () => {
    const query = ListIdeasQuerySchema.parse({ sort: "oldest" });
    const pageQuery = {
      sort: jest.fn(),
      skip: jest.fn(),
      limit: jest.fn(),
      exec: jest.fn().mockResolvedValue([]),
    };
    pageQuery.sort.mockReturnValue(pageQuery);
    pageQuery.skip.mockReturnValue(pageQuery);
    pageQuery.limit.mockReturnValue(pageQuery);
    ideaModel.find.mockReturnValue(pageQuery);
    ideaModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(0),
    });

    await service.findAll(query);

    expect(pageQuery.sort).toHaveBeenCalledWith({ createdAt: 1, _id: 1 });
    expect(likeModel.aggregate).not.toHaveBeenCalled();
  });

  it("filters by an exact tag without treating input as a regular expression", async () => {
    const query = ListIdeasQuerySchema.parse({ tag: "API+" });
    const pageQuery = {
      sort: jest.fn(),
      skip: jest.fn(),
      limit: jest.fn(),
      exec: jest.fn().mockResolvedValue([]),
    };
    pageQuery.sort.mockReturnValue(pageQuery);
    pageQuery.skip.mockReturnValue(pageQuery);
    pageQuery.limit.mockReturnValue(pageQuery);
    ideaModel.find.mockReturnValue(pageQuery);
    ideaModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(0),
    });

    await service.findAll(query);

    const filter = ideaModel.find.mock.calls[0][0];
    expect(filter.tags.test("api+")).toBe(true);
    expect(filter.tags.test("API+++foo")).toBe(false);
    expect(ideaModel.countDocuments).toHaveBeenCalledWith(filter);
  });

  it("rejects an invalid MongoDB identifier", async () => {
    await expect(service.findById("invalid-id")).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(ideaModel.findById).not.toHaveBeenCalled();
  });

  it("returns 404 when the idea does not exist", async () => {
    ideaModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.findById(ideaId),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("returns the idea with a computed like count when it exists", async () => {
    const idea = makeIdea();
    ideaModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(idea),
    });
    likeModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(6),
    });

    await expect(service.findById(ideaId)).resolves.toEqual({
      _id: idea._id,
      title: idea.title,
      description: idea.description,
      author: idea.author,
      tags: idea.tags,
      createdAt,
      updatedAt,
      likesCount: 6,
    });
    expect(likeModel.countDocuments).toHaveBeenCalledWith({ ideaId: idea._id });
  });
});
