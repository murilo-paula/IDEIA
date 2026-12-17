import { paginationQuerySchema } from "./pagination-query.dto";

describe("paginationQuerySchema", () => {
  it("provides a default page size and offset", () => {
    expect(paginationQuerySchema.parse({})).toEqual({ limit: 20, offset: 0 });
  });

  it("coerces query strings to numbers", () => {
    expect(paginationQuerySchema.parse({ limit: "10", offset: "20" })).toEqual({
      limit: 10,
      offset: 20,
    });
  });

  it("rejects limits above 50 and negative offsets", () => {
    expect(paginationQuerySchema.safeParse({ limit: "51" }).success).toBe(false);
    expect(paginationQuerySchema.safeParse({ offset: "-1" }).success).toBe(false);
  });
});
