import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { timingSafeEqual } from "node:crypto";
import type { Request } from "express";

export const MODERATOR_TOKEN_PROVIDER = "MODERATOR_TOKEN_PROVIDER";

@Injectable()
export class ModeratorTokenGuard implements CanActivate {
  constructor(
    @Inject(MODERATOR_TOKEN_PROVIDER)
    private readonly expectedToken: string,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authorization = request.headers.authorization;
    const match =
      typeof authorization === "string"
        ? /^Bearer\s+(.+)$/i.exec(authorization)
        : null;

    if (!match || !this.tokensMatch(match[1])) {
      throw new UnauthorizedException("Chave de moderação inválida");
    }

    return true;
  }

  private tokensMatch(receivedToken: string): boolean {
    const expected = Buffer.from(this.expectedToken);
    const received = Buffer.from(receivedToken);

    return (
      expected.length === received.length && timingSafeEqual(expected, received)
    );
  }
}
