import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectConnection, InjectModel } from "@nestjs/mongoose";
import { Connection, Model, Types } from "mongoose";
import { Comment } from "../comments/comment.schema";
import { Idea } from "../ideas/idea.schema";
import { IdeaLike } from "../likes/like.schema";

@Injectable()
export class ModerationService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,
    @InjectModel(Idea.name)
    private readonly ideaModel: Model<Idea>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<Comment>,
    @InjectModel(IdeaLike.name)
    private readonly likeModel: Model<IdeaLike>,
  ) {}

  async deleteIdea(ideaId: string): Promise<void> {
    if (!Types.ObjectId.isValid(ideaId)) {
      throw new BadRequestException("O identificador da ideia é inválido");
    }

    const objectId = new Types.ObjectId(ideaId);
    const session = await this.connection.startSession();

    try {
      await session.withTransaction(async () => {
        const idea = await this.ideaModel.findById(objectId).session(session).exec();

        if (!idea) {
          throw new NotFoundException("Ideia não encontrada");
        }

        await this.commentModel
          .deleteMany({ ideaId: objectId })
          .session(session)
          .exec();
        await this.likeModel
          .deleteMany({ ideaId: objectId })
          .session(session)
          .exec();
        await this.ideaModel
          .deleteOne({ _id: objectId })
          .session(session)
          .exec();
      });
    } finally {
      await session.endSession();
    }
  }
}
