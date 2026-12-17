import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { CreateIdeaDto } from "./dto/create-idea.dto";
import { ListIdeasQueryDto } from "./dto/list-ideas-query.dto";
import { Idea, IdeaDocument, IdeaResponse } from "./idea.schema";
import { IdeaLike } from "../likes/like.schema";

interface IdeaLikeCount {
  _id: Types.ObjectId;
  count: number;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

@Injectable()
export class IdeasService {
  constructor(
    @InjectModel(Idea.name)
    private readonly ideaModel: Model<Idea>,
    @InjectModel(IdeaLike.name)
    private readonly likeModel: Model<IdeaLike>,
  ) {}

  async create(createIdeaDto: CreateIdeaDto): Promise<IdeaResponse> {
    const idea = await this.ideaModel.create(createIdeaDto);

    return this.toResponse(idea, 0);
  }

  async findAll(query: ListIdeasQueryDto) {
    const filter = query.tag
      ? { tags: new RegExp(`^${escapeRegExp(query.tag)}$`, "i") }
      : {};
    const sortDirection = query.sort === "oldest" ? 1 : -1;

    const [ideas, total] = await Promise.all([
      this.ideaModel
        .find(filter)
        .sort({ createdAt: sortDirection, _id: sortDirection })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.ideaModel.countDocuments(filter).exec(),
    ]);

    const likeCounts = ideas.length
      ? await this.likeModel
          .aggregate<IdeaLikeCount>([
            { $match: { ideaId: { $in: ideas.map((idea) => idea._id) } } },
            { $group: { _id: "$ideaId", count: { $sum: 1 } } },
          ])
          .exec()
      : [];
    const likesByIdeaId = new Map(
      likeCounts.map(({ _id, count }) => [_id.toString(), count]),
    );

    return {
      items: ideas.map((idea) =>
        this.toResponse(idea, likesByIdeaId.get(idea._id.toString()) ?? 0),
      ),
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async findById(id: string): Promise<IdeaResponse> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("O identificador da ideia é inválido");
    }

    const idea = await this.ideaModel.findById(id).exec();

    if (!idea) {
      throw new NotFoundException("Ideia não encontrada");
    }

    const likesCount = await this.likeModel
      .countDocuments({ ideaId: idea._id })
      .exec();

    return this.toResponse(idea, likesCount);
  }

  private toResponse(idea: IdeaDocument, likesCount: number): IdeaResponse {
    return {
      _id: idea._id,
      title: idea.title,
      description: idea.description,
      author: idea.author,
      tags: idea.tags,
      createdAt: idea.createdAt,
      updatedAt: idea.updatedAt,
      likesCount,
    };
  }
}
