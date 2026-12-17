import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { IdeaLike, IdeaLikeSchema } from "../likes/like.schema";
import { Idea, IdeaSchema } from "./idea.schema";
import { IdeasController } from "./ideas.controller";
import { IdeasService } from "./ideas.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Idea.name, schema: IdeaSchema },
      { name: IdeaLike.name, schema: IdeaLikeSchema },
    ]),
  ],
  controllers: [IdeasController],
  providers: [IdeasService],
})
export class IdeasModule {}
