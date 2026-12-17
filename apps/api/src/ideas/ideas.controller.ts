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
import { CreateIdeaSchema, type CreateIdeaDto } from "./dto/create-idea.dto";
import {
  ListIdeasQuerySchema,
  type ListIdeasQueryDto,
} from "./dto/list-ideas-query.dto";
import { IdeaDocument } from "./idea.schema";
import { IdeasService } from "./ideas.service";

@ApiTags("Ideas")
@Controller("ideas")
export class IdeasController {
  constructor(private readonly ideasService: IdeasService) {}

  @Post()
  @ApiOperation({ summary: "Publica uma ideia" })
  @ApiCreatedResponse({ description: "A ideia foi criada" })
  async create(
    @Body({ schema: CreateIdeaSchema }) createIdeaDto: CreateIdeaDto,
  ): Promise<IdeaDocument> {
    return this.ideasService.create(createIdeaDto);
  }

  @Get()
  @ApiOperation({ summary: "Lista ideias e permite filtrar por uma tag" })
  @ApiOkResponse({ description: "Página de ideias" })
  @ApiBadRequestResponse({ description: "Parâmetros de consulta inválidos" })
  async findAll(
    @Query({ schema: ListIdeasQuerySchema }) query: ListIdeasQueryDto,
  ) {
    return this.ideasService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Consulta uma ideia pelo identificador" })
  @ApiParam({ name: "id", description: "Identificador MongoDB da ideia" })
  @ApiOkResponse({ description: "A ideia foi encontrada" })
  @ApiBadRequestResponse({ description: "O identificador é inválido" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async findById(@Param("id") id: string): Promise<IdeaDocument> {
    return this.ideasService.findById(id);
  }
}
