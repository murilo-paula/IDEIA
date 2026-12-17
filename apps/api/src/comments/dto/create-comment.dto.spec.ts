import { CreateCommentSchema } from "./create-comment.dto";

describe("CreateCommentSchema", () => {
  it("accepts a trimmed author and comment", () => {
    expect(
      CreateCommentSchema.parse({
        author: "  Murilo  ",
        content: "  Uma contribuição útil.  ",
      }),
    ).toEqual({ author: "Murilo", content: "Uma contribuição útil." });
  });

  it("requires a non-blank author and comment", () => {
    expect(
      CreateCommentSchema.safeParse({ author: "   ", content: "Texto" }).success,
    ).toBe(false);
    expect(
      CreateCommentSchema.safeParse({ author: "Murilo", content: "   " }).success,
    ).toBe(false);
  });

  it("rejects fields that exceed their approved limits", () => {
    expect(
      CreateCommentSchema.safeParse({ author: "a".repeat(81), content: "Texto" })
        .success,
    ).toBe(false);
    expect(
      CreateCommentSchema.safeParse({ author: "Murilo", content: "a".repeat(1001) })
        .success,
    ).toBe(false);
  });
});
