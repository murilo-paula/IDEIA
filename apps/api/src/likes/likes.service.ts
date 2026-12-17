import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { z } from "zod";
import { Idea } from "../ideas/idea.schema";
import { IdeaLike } from "./like.schema";

export interface LikeResult {
  liked: boolean;
  changed: boolean;
  likesCount: number;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

@Injectable()
export class LikesService {
  constructor(
    @InjectModel(IdeaLike.name)
    private readonly likeModel: Model<IdeaLike>,
    @InjectModel(Idea.name)
    private readonly ideaModel: Model<Idea>,
  ) {}

  async like(ideaId: string, visitorId: string): Promise<LikeResult> {
    if (!z.string().uuid().safeParse(visitorId).success) {
      throw new BadRequestException("O identificador do navegador é inválido");
    }

    const objectId = await this.getExistingIdeaId(ideaId);

    let changed = false;

    try {
      await this.likeModel.create({ ideaId: objectId, visitorId });
      changed = true;
    } catch (error) {
      if (!isDuplicateKeyError(error)) {
        throw error;
      }
    }

    const likesCount = await this.likeModel
      .countDocuments({ ideaId: objectId })
      .exec();

    return { liked: true, changed, likesCount };
  }

  async unlike(ideaId: string, visitorId?: string): Promise<LikeResult> {
    if (visitorId && !z.string().uuid().safeParse(visitorId).success) {
      throw new BadRequestException("O identificador do navegador é inválido");
    }

    const objectId = await this.getExistingIdeaId(ideaId);
    let changed = false;

    if (visitorId) {
      const result = await this.likeModel
        .deleteOne({ ideaId: objectId, visitorId })
        .exec();
      changed = result.deletedCount === 1;
    }

    const likesCount = await this.likeModel
      .countDocuments({ ideaId: objectId })
      .exec();

    return { liked: false, changed, likesCount };
  }

  private async getExistingIdeaId(ideaId: string): Promise<Types.ObjectId> {
    if (!Types.ObjectId.isValid(ideaId)) {
      throw new BadRequestException("O identificador da ideia é inválido");
    }

    const objectId = new Types.ObjectId(ideaId);
    const ideaExists = await this.ideaModel.exists({ _id: objectId }).exec();

    if (!ideaExists) {
      throw new NotFoundException("Ideia não encontrada");
    }

    return objectId;
  }
}
