import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { Comment, CommentSchema } from "../comments/comment.schema";
import { Idea, IdeaSchema } from "../ideas/idea.schema";
import { IdeaLike, IdeaLikeSchema } from "../likes/like.schema";
import { MODERATOR_TOKEN_PROVIDER, ModeratorTokenGuard } from "./moderator-token.guard";
import { ModerationController } from "./moderation.controller";
import { ModerationService } from "./moderation.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Idea.name, schema: IdeaSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: IdeaLike.name, schema: IdeaLikeSchema },
    ]),
  ],
  controllers: [ModerationController],
  providers: [
    ModerationService,
    ModeratorTokenGuard,
    {
      provide: MODERATOR_TOKEN_PROVIDER,
      useFactory: (configService: ConfigService) =>
        configService.getOrThrow<string>("MODERATOR_TOKEN"),
      inject: [ConfigService],
    },
  ],
})
export class ModerationModule {}
