import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import {
  CreateCommentSchema,
  type CreateCommentDto,
} from "./dto/create-comment.dto";
import {
  ListCommentsQuerySchema,
  type ListCommentsQueryDto,
} from "./dto/list-comments-query.dto";
import { CommentDocument } from "./comment.schema";
import { CommentsService } from "./comments.service";

@ApiTags("Comments")
@Controller("ideas/:ideaId/comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: "Adiciona um comentário a uma ideia" })
  @ApiParam({ name: "ideaId", description: "Identificador MongoDB da ideia" })
  @ApiCreatedResponse({ description: "O comentário foi criado" })
  @ApiBadRequestResponse({ description: "O identificador ou os dados são inválidos" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async create(
    @Param("ideaId") ideaId: string,
    @Body({ schema: CreateCommentSchema }) createCommentDto: CreateCommentDto,
  ): Promise<CommentDocument> {
    return this.commentsService.create(ideaId, createCommentDto);
  }

  @Get()
  @ApiOperation({ summary: "Lista comentários de uma ideia, do mais antigo ao mais novo" })
  @ApiParam({ name: "ideaId", description: "Identificador MongoDB da ideia" })
  @ApiOkResponse({ description: "Página de comentários da ideia" })
  @ApiBadRequestResponse({ description: "O identificador ou os parâmetros são inválidos" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async findByIdeaId(
    @Param("ideaId") ideaId: string,
    @Query({ schema: ListCommentsQuerySchema }) query: ListCommentsQueryDto,
  ) {
    return this.commentsService.findByIdeaId(ideaId, query);
  }
}
