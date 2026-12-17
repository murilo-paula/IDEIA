import cookieParser from "cookie-parser";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import type { AddressInfo } from "node:net";
import { LIKE_COOKIE_SECURE, LikesController } from "./likes.controller";
import { LikesService } from "./likes.service";

const COOKIE_SECRET = "test-cookie-secret-with-at-least-32-characters";
const IDEA_ID = "64f1a3b2c4d5e6f708192a3b";

describe("LikesController signed visitor cookie", () => {
  let app: INestApplication;
  let baseUrl: string;
  const likesService = { like: jest.fn(), unlike: jest.fn() };

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [LikesController],
      providers: [
        { provide: LikesService, useValue: likesService },
        { provide: LIKE_COOKIE_SECURE, useValue: false },
      ],
    }).compile();

    app = testingModule.createNestApplication();
    app.use(cookieParser(COOKIE_SECRET));
    await app.listen(0, "127.0.0.1");

    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    likesService.like.mockResolvedValue({
      liked: true,
      changed: true,
      likesCount: 1,
    });
    likesService.unlike.mockResolvedValue({
      liked: false,
      changed: true,
      likesCount: 0,
    });
  });

  it("sets a signed HttpOnly cookie that lasts one year", async () => {
    const response = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "POST",
    });
    const setCookie = response.headers.get("set-cookie");
    const visitorId = likesService.like.mock.calls[0][1] as string;

    expect(response.status).toBe(200);
    expect(visitorId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(setCookie).toContain("ideia_visitor_id=s%3A");
    expect(setCookie).toContain("Max-Age=31536000");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Lax");
    expect(likesService.like).toHaveBeenCalledWith(IDEA_ID, visitorId);
  });

  it("reuses a valid signed cookie on later likes", async () => {
    const firstResponse = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "POST",
    });
    const cookie = firstResponse.headers.get("set-cookie")?.split(";")[0];
    const visitorId = likesService.like.mock.calls[0][1];
    likesService.like.mockClear();

    const secondResponse = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "POST",
      headers: { cookie: cookie ?? "" },
    });

    expect(secondResponse.status).toBe(200);
    expect(likesService.like).toHaveBeenCalledWith(IDEA_ID, visitorId);
    expect(secondResponse.headers.get("set-cookie")).toBeNull();
  });

  it("replaces a tampered cookie with a newly signed identifier", async () => {
    const response = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "POST",
      headers: { cookie: "ideia_visitor_id=forged-visitor-id" },
    });
    const visitorId = likesService.like.mock.calls[0][1] as string;

    expect(response.status).toBe(200);
    expect(visitorId).not.toBe("forged-visitor-id");
    expect(response.headers.get("set-cookie")).toContain("ideia_visitor_id=s%3A");
  });

  it("unlikes using the signed cookie and does not set a new cookie", async () => {
    const firstResponse = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "POST",
    });
    const cookie = firstResponse.headers.get("set-cookie")?.split(";")[0];
    const visitorId = likesService.like.mock.calls[0][1];

    const response = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "DELETE",
      headers: { cookie: cookie ?? "" },
    });

    expect(response.status).toBe(200);
    expect(likesService.unlike).toHaveBeenCalledWith(IDEA_ID, visitorId);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("unlikes without a valid cookie as a safe no-op call", async () => {
    const response = await fetch(`${baseUrl}/ideas/${IDEA_ID}/likes`, {
      method: "DELETE",
      headers: { cookie: "ideia_visitor_id=forged-visitor-id" },
    });

    expect(response.status).toBe(200);
    expect(likesService.unlike).toHaveBeenCalledWith(IDEA_ID, undefined);
  });
});
