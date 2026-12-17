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
import { CreateIdeaDto } from "./dto/create-idea.dto";
import { ListIdeasQueryDto } from "./dto/list-ideas-query.dto";
import { IdeaResponse } from "./idea.schema";
import { IdeasService } from "./ideas.service";

@ApiTags("Ideas")
@Controller("ideas")
export class IdeasController {
  constructor(private readonly ideasService: IdeasService) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 600_000 } })
  @ApiOperation({ summary: "Publica uma ideia" })
  @ApiBody({ type: CreateIdeaDto })
  @ApiCreatedResponse({ description: "A ideia foi criada" })
  async create(@Body() createIdeaDto: CreateIdeaDto): Promise<IdeaResponse> {
    return this.ideasService.create(createIdeaDto);
  }

  @Get()
  @ApiOperation({ summary: "Lista ideias e permite filtrar por uma tag" })
  @ApiQuery({ name: "tag", required: false, description: "Tag exata, sem diferenciar maiúsculas e minúsculas" })
  @ApiQuery({ name: "sort", required: false, enum: ["newest", "oldest"], description: "Ordem cronológica (padrão: newest)" })
  @ApiQuery({ name: "limit", required: false, description: "Itens por página (padrão 20, máximo 50)" })
  @ApiQuery({ name: "offset", required: false, description: "Quantidade de itens a ignorar (padrão 0)" })
  @ApiOkResponse({ description: "Página de ideias" })
  @ApiBadRequestResponse({ description: "Parâmetros de consulta inválidos" })
  async findAll(@Query() query: ListIdeasQueryDto) {
    return this.ideasService.findAll(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Consulta uma ideia pelo identificador" })
  @ApiParam({ name: "id", description: "Identificador MongoDB da ideia" })
  @ApiOkResponse({ description: "A ideia foi encontrada" })
  @ApiBadRequestResponse({ description: "O identificador é inválido" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async findById(@Param("id") id: string): Promise<IdeaResponse> {
    return this.ideasService.findById(id);
  }
}
