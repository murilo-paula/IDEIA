import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Model, Types } from "mongoose";
import { Idea } from "../ideas/idea.schema";
import { IdeaLike } from "./like.schema";
import { LikesService } from "./likes.service";

const ideaId = "64f1a3b2c4d5e6f708192a3b";
const visitorId = "4be6c8c0-5e55-4a14-9e4f-2af164430112";

describe("LikesService", () => {
  let service: LikesService;
  let likeModel: { create: jest.Mock; countDocuments: jest.Mock; deleteOne: jest.Mock };
  let ideaModel: { exists: jest.Mock };

  beforeEach(() => {
    likeModel = {
      create: jest.fn(),
      countDocuments: jest.fn(),
      deleteOne: jest.fn(),
    };
    ideaModel = { exists: jest.fn() };
    service = new LikesService(
      likeModel as unknown as Model<IdeaLike>,
      ideaModel as unknown as Model<Idea>,
    );
    ideaModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(ideaId) }),
    });
    likeModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(1),
    });
  });

  it("creates one like and returns the current count", async () => {
    likeModel.create.mockResolvedValue({});

    await expect(service.like(ideaId, visitorId)).resolves.toEqual({
      liked: true,
      changed: true,
      likesCount: 1,
    });
    expect(likeModel.create).toHaveBeenCalledWith({
      ideaId: new Types.ObjectId(ideaId),
      visitorId,
    });
  });

  it("treats a duplicate like as an idempotent success", async () => {
    likeModel.create.mockRejectedValue({ code: 11000 });

    await expect(service.like(ideaId, visitorId)).resolves.toEqual({
      liked: true,
      changed: false,
      likesCount: 1,
    });
  });

  it("rejects an invalid idea or visitor identifier", async () => {
    await expect(service.like("invalid-id", visitorId)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.like(ideaId, "not-a-uuid")).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(ideaModel.exists).not.toHaveBeenCalled();
  });

  it("returns not found when the idea does not exist", async () => {
    ideaModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(service.like(ideaId, visitorId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(likeModel.create).not.toHaveBeenCalled();
  });

  it("removes an existing like and returns the updated count", async () => {
    likeModel.deleteOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ deletedCount: 1 }),
    });
    likeModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(0),
    });

    await expect(service.unlike(ideaId, visitorId)).resolves.toEqual({
      liked: false,
      changed: true,
      likesCount: 0,
    });
    expect(likeModel.deleteOne).toHaveBeenCalledWith({
      ideaId: new Types.ObjectId(ideaId),
      visitorId,
    });
  });

  it("treats unlike without a matching like as idempotent", async () => {
    likeModel.deleteOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ deletedCount: 0 }),
    });
    likeModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(2),
    });

    await expect(service.unlike(ideaId, visitorId)).resolves.toEqual({
      liked: false,
      changed: false,
      likesCount: 2,
    });
  });

  it("treats unlike without a visitor cookie as no-op for the count", async () => {
    likeModel.countDocuments.mockReturnValue({
      exec: jest.fn().mockResolvedValue(3),
    });

    await expect(service.unlike(ideaId, undefined)).resolves.toEqual({
      liked: false,
      changed: false,
      likesCount: 3,
    });
    expect(likeModel.deleteOne).not.toHaveBeenCalled();
  });

  it("rejects unlike for invalid identifiers or missing idea", async () => {
    await expect(service.unlike("invalid-id", visitorId)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.unlike(ideaId, "not-a-uuid")).rejects.toBeInstanceOf(
      BadRequestException,
    );

    ideaModel.exists.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });
    await expect(service.unlike(ideaId, visitorId)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
