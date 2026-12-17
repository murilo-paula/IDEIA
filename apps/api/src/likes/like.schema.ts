import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type IdeaLikeDocument = HydratedDocument<IdeaLike>;

@Schema({
  collection: "likes",
  timestamps: { createdAt: true, updatedAt: false },
  versionKey: false,
})
export class IdeaLike {
  @Prop({ type: Types.ObjectId, ref: "Idea", required: true })
  ideaId!: Types.ObjectId;

  @Prop({ required: true, type: String, maxlength: 36 })
  visitorId!: string;
}

export const IdeaLikeSchema = SchemaFactory.createForClass(IdeaLike);
IdeaLikeSchema.index({ ideaId: 1, visitorId: 1 }, { unique: true });
