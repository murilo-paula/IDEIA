import {
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { Model, Types } from "mongoose";
import { Idea } from "../ideas/idea.schema";
import { Comment } from "./comment.schema";
import { CreateCommentSchema } from "./dto/create-comment.dto";
import { ListCommentsQuerySchema } from "./dto/list-comments-query.dto";
import { CommentsService } from "./comments.service";

const ideaId = "64f1a3b2c4d5e6f708192a3b";

describe("CommentsService", () => {
  let service: CommentsService;
  let commentModel: {
    create: jest.Mock;
    find: jest.Mock;
    countDocuments: jest.Mock;
  };
  let ideaModel: { exists: jest.Mock };

  beforeEach(() => {
    commentModel = {
      create: jest.fn(),
      find: jest.fn(),
      countDocuments: jest.fn(),
    };
    ideaModel = { exists: jest.fn() };
    service = new CommentsService(
      commentModel as unknown as Model<Comment>,
      ideaModel as unknown as Model<Idea>,
    );
    ideaModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(ideaId) }),
    });
  });

  it("creates a comment linked to an existing idea", async () => {
    const input = CreateCommentSchema.parse({
      author: "Murilo",
      content: "Boa sugestão.",
    });
    const savedComment = { ...input, ideaId: new Types.ObjectId(ideaId) };
    commentModel.create.mockResolvedValue(savedComment);

    await expect(service.create(ideaId, input)).resolves.toBe(savedComment);
    expect(commentModel.create).toHaveBeenCalledWith({
      ...input,
      ideaId: new Types.ObjectId(ideaId),
    });
  });

  it("rejects an invalid idea identifier", async () => {
    await expect(
      service.create("invalid-id", { author: "Murilo", content: "Texto" }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(ideaModel.exists).not.toHaveBeenCalled();
  });

  it("returns not found when the parent idea does not exist", async () => {
    ideaModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.create(ideaId, { author: "Murilo", content: "Texto" }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(commentModel.create).not.toHaveBeenCalled();
  });

  it("lists comments chronologically with pagination metadata", async () => {
    const query = ListCommentsQuerySchema.parse({ limit: "10", offset: "5" });
    const pageQuery = {
      sort: jest.fn(),
      skip: jest.fn(),
      limit: jest.fn(),
      exec: jest.fn().mockResolvedValue([{ content: "Primeiro comentário" }]),
    };
    pageQuery.sort.mockReturnValue(pageQuery);
    pageQuery.skip.mockReturnValue(pageQuery);
    pageQuery.limit.mockReturnValue(pageQuery);
    commentModel.find.mockReturnValue(pageQuery);
    commentModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(12),
    });

    await expect(service.findByIdeaId(ideaId, query)).resolves.toEqual({
      items: [{ content: "Primeiro comentário" }],
      total: 12,
      limit: 10,
      offset: 5,
    });
    expect(pageQuery.sort).toHaveBeenCalledWith({ createdAt: 1, _id: 1 });
    expect(pageQuery.skip).toHaveBeenCalledWith(5);
    expect(pageQuery.limit).toHaveBeenCalledWith(10);
  });
});
