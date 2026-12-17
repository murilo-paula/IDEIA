import { ListIdeasQuerySchema } from "./list-ideas-query.dto";

describe("ListIdeasQuerySchema", () => {
  it("uses the default page size and offset", () => {
    expect(ListIdeasQuerySchema.parse({})).toEqual({
      limit: 20,
      offset: 0,
    });
  });

  it("coerces numeric query values and normalizes a tag", () => {
    expect(
      ListIdeasQuerySchema.parse({
        tag: "  NestJS   API ",
        limit: "10",
        offset: "20",
      }),
    ).toEqual({
      tag: "NestJS API",
      limit: 10,
      offset: 20,
    });
  });

  it("rejects invalid limits, offsets and empty tags", () => {
    expect(ListIdeasQuerySchema.safeParse({ limit: "51" }).success).toBe(false);
    expect(ListIdeasQuerySchema.safeParse({ offset: "-1" }).success).toBe(false);
    expect(ListIdeasQuerySchema.safeParse({ tag: "   " }).success).toBe(false);
  });
});
