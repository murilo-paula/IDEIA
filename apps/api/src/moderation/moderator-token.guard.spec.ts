import {
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import {
  MODERATOR_TOKEN_PROVIDER,
  ModeratorTokenGuard,
} from "./moderator-token.guard";

const MODERATOR_TOKEN = "a".repeat(64);

function contextWithAuthorization(authorization?: string): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers: { authorization } }),
    }),
  } as unknown as ExecutionContext;
}

describe("ModeratorTokenGuard", () => {
  let guard: ModeratorTokenGuard;

  beforeEach(() => {
    guard = new ModeratorTokenGuard(MODERATOR_TOKEN);
  });

  it("allows a matching Bearer token", () => {
    expect(
      guard.canActivate(contextWithAuthorization(`Bearer ${MODERATOR_TOKEN}`)),
    ).toBe(true);
  });

  it("rejects a missing or incorrect token", () => {
    expect(() => guard.canActivate(contextWithAuthorization())).toThrow(
      UnauthorizedException,
    );
    expect(() =>
      guard.canActivate(contextWithAuthorization("Bearer wrong-token")),
    ).toThrow(UnauthorizedException);
  });

  it("rejects malformed authorization schemes", () => {
    expect(() =>
      guard.canActivate(contextWithAuthorization(`Basic ${MODERATOR_TOKEN}`)),
    ).toThrow(UnauthorizedException);
  });
});
