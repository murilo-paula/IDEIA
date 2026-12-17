import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { Idea, IdeaSchema } from "../ideas/idea.schema";
import { IdeaLike, IdeaLikeSchema } from "./like.schema";
import { LIKE_COOKIE_SECURE, LikesController } from "./likes.controller";
import { LikesService } from "./likes.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: IdeaLike.name, schema: IdeaLikeSchema },
      { name: Idea.name, schema: IdeaSchema },
    ]),
  ],
  controllers: [LikesController],
  providers: [
    LikesService,
    {
      provide: LIKE_COOKIE_SECURE,
      useFactory: (configService: ConfigService) =>
        configService.get<string>("NODE_ENV") === "production",
      inject: [ConfigService],
    },
  ],
})
export class LikesModule {}
