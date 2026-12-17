import {
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { Model } from "mongoose";
import { CreateIdeaSchema } from "./dto/create-idea.dto";
import { ListIdeasQuerySchema } from "./dto/list-ideas-query.dto";
import { Idea, IdeaDocument } from "./idea.schema";
import { IdeasService } from "./ideas.service";

describe("IdeasService", () => {
  let service: IdeasService;
  let ideaModel: {
    create: jest.Mock;
    findById: jest.Mock;
    find: jest.Mock;
    countDocuments: jest.Mock;
  };

  beforeEach(() => {
    ideaModel = {
      create: jest.fn(),
      findById: jest.fn(),
      find: jest.fn(),
      countDocuments: jest.fn(),
    };
    service = new IdeasService(ideaModel as unknown as Model<Idea>);
  });

  it("creates an idea through the Mongoose model", async () => {
    const createIdeaDto = CreateIdeaSchema.parse({
      title: "Criar documentação interna",
      description: "Centralizar as decisões importantes do time.",
      author: "Murilo",
    });
    const createdIdea = { _id: "idea-id", ...createIdeaDto };
    ideaModel.create.mockResolvedValue(createdIdea);

    await expect(service.create(createIdeaDto)).resolves.toBe(createdIdea);
    expect(ideaModel.create).toHaveBeenCalledWith(createIdeaDto);
  });

  it("lists ideas newest first and returns pagination metadata", async () => {
    const query = ListIdeasQuerySchema.parse({ limit: "10", offset: "20" });
    const pageQuery = {
      sort: jest.fn(),
      skip: jest.fn(),
      limit: jest.fn(),
      exec: jest.fn().mockResolvedValue([{ _id: "idea-id" }]),
    };
    pageQuery.sort.mockReturnValue(pageQuery);
    pageQuery.skip.mockReturnValue(pageQuery);
    pageQuery.limit.mockReturnValue(pageQuery);
    ideaModel.find.mockReturnValue(pageQuery);
    ideaModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(31),
    });

    await expect(service.findAll(query)).resolves.toEqual({
      items: [{ _id: "idea-id" }],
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
      service.findById("64f1a3b2c4d5e6f708192a3b"),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("returns the idea when it exists", async () => {
    const idea = { _id: "64f1a3b2c4d5e6f708192a3b" } as IdeaDocument;
    ideaModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(idea),
    });

    await expect(
      service.findById("64f1a3b2c4d5e6f708192a3b"),
    ).resolves.toBe(idea);
  });
});
