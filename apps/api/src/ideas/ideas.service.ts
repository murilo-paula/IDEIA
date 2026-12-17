import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import type { CreateIdeaDto } from "./dto/create-idea.dto";
import type { ListIdeasQueryDto } from "./dto/list-ideas-query.dto";
import { Idea, IdeaDocument } from "./idea.schema";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

@Injectable()
export class IdeasService {
  constructor(
    @InjectModel(Idea.name)
    private readonly ideaModel: Model<Idea>,
  ) {}

  async create(createIdeaDto: CreateIdeaDto): Promise<IdeaDocument> {
    return this.ideaModel.create(createIdeaDto);
  }

  async findAll(query: ListIdeasQueryDto) {
    const filter = query.tag
      ? { tags: new RegExp(`^${escapeRegExp(query.tag)}$`, "i") }
      : {};
    const sortDirection = query.sort === "oldest" ? 1 : -1;

    const [items, total] = await Promise.all([
      this.ideaModel
        .find(filter)
        .sort({ createdAt: sortDirection, _id: sortDirection })
        .skip(query.offset)
        .limit(query.limit)
        .exec(),
      this.ideaModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async findById(id: string): Promise<IdeaDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("O identificador da ideia é inválido");
    }

    const idea = await this.ideaModel.findById(id).exec();

    if (!idea) {
      throw new NotFoundException("Ideia não encontrada");
    }

    return idea;
  }
}
