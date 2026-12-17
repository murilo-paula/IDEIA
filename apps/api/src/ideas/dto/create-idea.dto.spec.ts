import { CreateIdeaSchema } from "./create-idea.dto";

describe("CreateIdeaSchema", () => {
  const validIdea = {
    title: "Melhorar o processo de revisão",
    description: "Adicionar uma checklist simples para revisões de código.",
    author: "Murilo",
  };

  it("requires title, description and author", () => {
    expect(CreateIdeaSchema.safeParse({}).success).toBe(false);
  });

  it("defaults tags to an empty array", () => {
    const result = CreateIdeaSchema.parse(validIdea);

    expect(result.tags).toEqual([]);
  });

  it("trims and collapses tag whitespace, ignoring case for duplicates", () => {
    const result = CreateIdeaSchema.parse({
      ...validIdea,
      tags: ["  NestJS   API ", "nestjs api", "Inovação"],
    });

    expect(result.tags).toEqual(["NestJS API", "Inovação"]);
  });

  it("rejects blank required fields and more than five submitted tags", () => {
    expect(
      CreateIdeaSchema.safeParse({ ...validIdea, title: "   " }).success,
    ).toBe(false);
    expect(
      CreateIdeaSchema.safeParse({
        ...validIdea,
        tags: ["a", "b", "c", "d", "e", "f"],
      }).success,
    ).toBe(false);
  });
});
