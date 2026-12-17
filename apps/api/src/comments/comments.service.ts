import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Idea } from "../ideas/idea.schema";
import type { CreateCommentDto } from "./dto/create-comment.dto";
import type { ListCommentsQueryDto } from "./dto/list-comments-query.dto";
import { Comment, CommentDocument } from "./comment.schema";

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<Comment>,
    @InjectModel(Idea.name)
    private readonly ideaModel: Model<Idea>,
  ) {}

  async create(ideaId: string, createCommentDto: CreateCommentDto): Promise<CommentDocument> {
    const ideaObjectId = await this.getExistingIdeaId(ideaId);

    return this.commentModel.create({
      ...createCommentDto,
      ideaId: ideaObjectId,
    });
  }

  async findByIdeaId(ideaId: string, query: ListCommentsQueryDto) {
    const ideaObjectId = await this.getExistingIdeaId(ideaId);
    const filter = { ideaId: ideaObjectId };

    const [items, total] = await Promise.all([
      this.commentModel
        .find(filter)
        .sort({ createdAt: 1, _id: 1 })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.commentModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      total,
      limit: query.limit,
      offset: query.offset,
    };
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
