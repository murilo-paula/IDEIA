import { ListIdeasQuerySchema } from "./list-ideas-query.dto";

describe("ListIdeasQuerySchema", () => {
  it("defaults to newest ideas with the standard page", () => {
    expect(ListIdeasQuerySchema.parse({})).toEqual({
      limit: 20,
      offset: 0,
      sort: "newest",
    });
  });

  it("accepts oldest-first order and normalizes a tag", () => {
    expect(
      ListIdeasQuerySchema.parse({
        tag: "  NestJS   API ",
        sort: "oldest",
      }),
    ).toEqual({
      tag: "NestJS API",
      limit: 20,
      offset: 0,
      sort: "oldest",
    });
  });

  it("rejects unsupported sort values and empty tags", () => {
    expect(ListIdeasQuerySchema.safeParse({ sort: "random" }).success).toBe(false);
    expect(ListIdeasQuerySchema.safeParse({ tag: "   " }).success).toBe(false);
  });
});
