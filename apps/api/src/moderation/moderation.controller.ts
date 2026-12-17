import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { ModeratorTokenGuard } from "./moderator-token.guard";
import { ModerationService } from "./moderation.service";

@ApiTags("Moderation")
@Controller("ideas")
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(ModeratorTokenGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Exclui uma ideia e seus comentários e curtidas (moderação)",
  })
  @ApiParam({ name: "id", description: "Identificador MongoDB da ideia" })
  @ApiNoContentResponse({ description: "A ideia e seus dados relacionados foram excluídos" })
  @ApiUnauthorizedResponse({ description: "Chave de moderação ausente ou inválida" })
  @ApiBadRequestResponse({ description: "O identificador da ideia é inválido" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async deleteIdea(@Param("id") id: string): Promise<void> {
    await this.moderationService.deleteIdea(id);
  }
}
