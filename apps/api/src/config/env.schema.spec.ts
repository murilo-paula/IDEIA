import { validateEnvironment } from "./env.schema";

describe("validateEnvironment", () => {
  const validConfig = {
    MONGODB_URI: "mongodb://127.0.0.1:27017/ideia",
  };

  it("applies defaults for the application environment and port", () => {
    const environment = validateEnvironment(validConfig);

    expect(environment.NODE_ENV).toBe("development");
    expect(environment.PORT).toBe(3000);
  });

  it("rejects an invalid MongoDB URI", () => {
    expect(() =>
      validateEnvironment({ MONGODB_URI: "not-a-mongodb-uri" }),
    ).toThrow();
  });

  it("rejects a port outside the valid range", () => {
    expect(() =>
      validateEnvironment({ ...validConfig, PORT: "70000" }),
    ).toThrow();
  });

  it("rejects a moderator token shorter than 32 characters", () => {
    expect(() =>
      validateEnvironment({ ...validConfig, MODERATOR_TOKEN: "too-short" }),
    ).toThrow();
  });
});
