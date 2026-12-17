import { validateEnvironment } from "./env.schema";

describe("validateEnvironment", () => {
  const validConfig = {
    MONGODB_URI: "mongodb://127.0.0.1:27017/ideia",
    LIKE_COOKIE_SECRET: "a".repeat(32),
    MODERATOR_TOKEN: "b".repeat(32),
  };

  it("applies defaults for the application environment and port", () => {
    const environment = validateEnvironment(validConfig);

    expect(environment.NODE_ENV).toBe("development");
    expect(environment.PORT).toBe(3000);
  });

  it("rejects an invalid MongoDB URI", () => {
    expect(() =>
      validateEnvironment({ ...validConfig, MONGODB_URI: "not-a-mongodb-uri" }),
    ).toThrow();
  });

  it("rejects a port outside the valid range", () => {
    expect(() =>
      validateEnvironment({ ...validConfig, PORT: "70000" }),
    ).toThrow();
  });

  it("requires a like-cookie secret of at least 32 characters", () => {
    expect(() =>
      validateEnvironment({ ...validConfig, LIKE_COOKIE_SECRET: "too-short" }),
    ).toThrow();
  });

  it("requires a moderator token", () => {
    const { MODERATOR_TOKEN: _moderatorToken, ...configWithoutModeratorToken } =
      validConfig;

    expect(() => validateEnvironment(configWithoutModeratorToken)).toThrow();
  });

  it("rejects a moderator token shorter than 32 characters", () => {
    expect(() =>
      validateEnvironment({ ...validConfig, MODERATOR_TOKEN: "too-short" }),
    ).toThrow();
  });
});
