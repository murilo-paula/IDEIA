import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { ListCommentsQueryDto } from "./dto/list-comments-query.dto";
import { CommentDocument } from "./comment.schema";
import { CommentsService } from "./comments.service";

@ApiTags("Comments")
@Controller("ideas/:ideaId/comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: 600_000 } })
  @ApiOperation({ summary: "Adiciona um comentário a uma ideia" })
  @ApiParam({ name: "ideaId", description: "Identificador MongoDB da ideia" })
  @ApiBody({ type: CreateCommentDto })
  @ApiCreatedResponse({ description: "O comentário foi criado" })
  @ApiBadRequestResponse({ description: "O identificador ou os dados são inválidos" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async create(
    @Param("ideaId") ideaId: string,
    @Body() createCommentDto: CreateCommentDto,
  ): Promise<CommentDocument> {
    return this.commentsService.create(ideaId, createCommentDto);
  }

  @Get()
  @ApiOperation({ summary: "Lista comentários de uma ideia, do mais antigo ao mais novo" })
  @ApiParam({ name: "ideaId", description: "Identificador MongoDB da ideia" })
  @ApiQuery({ name: "limit", required: false, description: "Itens por página (padrão 20, máximo 50)" })
  @ApiQuery({ name: "offset", required: false, description: "Quantidade de itens a ignorar (padrão 0)" })
  @ApiOkResponse({ description: "Página de comentários da ideia" })
  @ApiBadRequestResponse({ description: "O identificador ou os parâmetros são inválidos" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async findByIdeaId(
    @Param("ideaId") ideaId: string,
    @Query() query: ListCommentsQueryDto,
  ) {
    return this.commentsService.findByIdeaId(ideaId, query);
  }
}
