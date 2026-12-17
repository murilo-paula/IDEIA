import { randomUUID } from "node:crypto";
import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { LikeResult, LikesService } from "./likes.service";

export const LIKE_COOKIE_SECURE = "LIKE_COOKIE_SECURE";
const VISITOR_COOKIE_NAME = "ideia_visitor_id";
const VISITOR_COOKIE_MAX_AGE = 365 * 24 * 60 * 60 * 1000;

interface RequestWithSignedCookies extends Request {
  signedCookies: Record<string, string | false | undefined>;
}

@ApiTags("Likes")
@Controller("ideas/:ideaId/likes")
export class LikesController {
  constructor(
    private readonly likesService: LikesService,
    @Inject(LIKE_COOKIE_SECURE) private readonly secureCookie: boolean,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: "Curte uma ideia uma vez por navegador" })
  @ApiParam({ name: "ideaId", description: "Identificador MongoDB da ideia" })
  @ApiOkResponse({ description: "A ideia está curtida; inclui a contagem atual" })
  @ApiBadRequestResponse({ description: "O identificador da ideia é inválido" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async like(
    @Param("ideaId") ideaId: string,
    @Req() request: RequestWithSignedCookies,
    @Res({ passthrough: true }) response: Response,
  ) {
    const signedVisitorId = request.signedCookies?.[VISITOR_COOKIE_NAME];
    const hasValidVisitorId =
      typeof signedVisitorId === "string" && isUuidV4(signedVisitorId);
    const visitorId = hasValidVisitorId ? signedVisitorId : randomUUID();

    const result = await this.likesService.like(ideaId, visitorId);

    if (!hasValidVisitorId) {
      response.cookie(VISITOR_COOKIE_NAME, visitorId, {
        signed: true,
        httpOnly: true,
        sameSite: "lax",
        secure: this.secureCookie,
        maxAge: VISITOR_COOKIE_MAX_AGE,
        path: "/",
      });
    }

    return result;
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: "Remove a curtida do navegador atual" })
  @ApiParam({ name: "ideaId", description: "Identificador MongoDB da ideia" })
  @ApiOkResponse({ description: "Estado atual da curtida e contagem atualizada" })
  @ApiBadRequestResponse({ description: "O identificador da ideia é inválido" })
  @ApiNotFoundResponse({ description: "A ideia não existe" })
  async unlike(
    @Param("ideaId") ideaId: string,
    @Req() request: RequestWithSignedCookies,
  ): Promise<LikeResult> {
    const signedVisitorId = request.signedCookies?.[VISITOR_COOKIE_NAME];
    const visitorId =
      typeof signedVisitorId === "string" && isUuidV4(signedVisitorId)
        ? signedVisitorId
        : undefined;

    return this.likesService.unlike(ideaId, visitorId);
  }
}

function isUuidV4(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}
