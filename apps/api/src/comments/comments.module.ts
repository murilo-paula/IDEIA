import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Idea, IdeaSchema } from "../ideas/idea.schema";
import { Comment, CommentSchema } from "./comment.schema";
import { CommentsController } from "./comments.controller";
import { CommentsService } from "./comments.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Comment.name, schema: CommentSchema },
      { name: Idea.name, schema: IdeaSchema },
    ]),
  ],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}
