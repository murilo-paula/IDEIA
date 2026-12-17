import { environmentSchema } from "./env.schema";

describe("environmentSchema", () => {
  const validConfig = {
    MONGODB_URI: "mongodb://127.0.0.1:27017/ideia",
  };

  it("applies defaults for the application environment and port", () => {
    const environment = environmentSchema.parse(validConfig);

    expect(environment.NODE_ENV).toBe("development");
    expect(environment.PORT).toBe(3000);
  });

  it("rejects an invalid MongoDB URI", () => {
    expect(() =>
      environmentSchema.parse({ MONGODB_URI: "not-a-mongodb-uri" }),
    ).toThrow();
  });

  it("rejects a port outside the valid range", () => {
    expect(() =>
      environmentSchema.parse({ ...validConfig, PORT: "70000" }),
    ).toThrow();
  });

  it("rejects a moderator token shorter than 32 characters", () => {
    expect(() =>
      environmentSchema.parse({ ...validConfig, MODERATOR_TOKEN: "too-short" }),
    ).toThrow();
  });
});
