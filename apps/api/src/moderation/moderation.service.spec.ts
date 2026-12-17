import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Connection, Model, Types } from "mongoose";
import { Comment } from "../comments/comment.schema";
import { Idea } from "../ideas/idea.schema";
import { IdeaLike } from "../likes/like.schema";
import { ModerationService } from "./moderation.service";

const ideaId = "64f1a3b2c4d5e6f708192a3b";

describe("ModerationService", () => {
  let service: ModerationService;
  let connection: { startSession: jest.Mock };
  let session: { withTransaction: jest.Mock; endSession: jest.Mock };
  let ideaModel: { findById: jest.Mock; deleteOne: jest.Mock };
  let commentModel: { deleteMany: jest.Mock };
  let likeModel: { deleteMany: jest.Mock };

  beforeEach(() => {
    session = {
      withTransaction: jest.fn(async (callback: () => Promise<void>) => callback()),
      endSession: jest.fn().mockResolvedValue(undefined),
    };
    connection = {
      startSession: jest.fn().mockResolvedValue(session),
    };
    ideaModel = {
      findById: jest.fn(),
      deleteOne: jest.fn(),
    };
    commentModel = { deleteMany: jest.fn() };
    likeModel = { deleteMany: jest.fn() };

    service = new ModerationService(
      connection as unknown as Connection,
      ideaModel as unknown as Model<Idea>,
      commentModel as unknown as Model<Comment>,
      likeModel as unknown as Model<IdeaLike>,
    );
  });

  it("rejects an invalid idea id", async () => {
    await expect(service.deleteIdea("invalid-id")).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(connection.startSession).not.toHaveBeenCalled();
  });

  it("deletes the idea and related comments/likes in a transaction", async () => {
    const ideaQuery = { session: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(ideaId) }) };
    ideaModel.findById.mockReturnValue(ideaQuery);
    commentModel.deleteMany.mockReturnValue({ session: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue({ deletedCount: 2 }) });
    likeModel.deleteMany.mockReturnValue({ session: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue({ deletedCount: 3 }) });
    ideaModel.deleteOne.mockReturnValue({ session: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue({ deletedCount: 1 }) });

    await expect(service.deleteIdea(ideaId)).resolves.toBeUndefined();

    expect(connection.startSession).toHaveBeenCalled();
    expect(session.withTransaction).toHaveBeenCalledTimes(1);
    expect(commentModel.deleteMany).toHaveBeenCalledWith({ ideaId: new Types.ObjectId(ideaId) });
    expect(likeModel.deleteMany).toHaveBeenCalledWith({ ideaId: new Types.ObjectId(ideaId) });
    expect(ideaModel.deleteOne).toHaveBeenCalledWith({ _id: new Types.ObjectId(ideaId) });
    expect(session.endSession).toHaveBeenCalled();
  });

  it("throws not found and does not delete related records when idea is missing", async () => {
    const ideaQuery = { session: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue(null) };
    ideaModel.findById.mockReturnValue(ideaQuery);

    await expect(service.deleteIdea(ideaId)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    expect(commentModel.deleteMany).not.toHaveBeenCalled();
    expect(likeModel.deleteMany).not.toHaveBeenCalled();
    expect(ideaModel.deleteOne).not.toHaveBeenCalled();
    expect(session.endSession).toHaveBeenCalled();
  });
});
