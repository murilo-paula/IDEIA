import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type CommentDocument = HydratedDocument<Comment>;

@Schema({
  timestamps: { createdAt: true, updatedAt: false },
  versionKey: false,
})
export class Comment {
  @Prop({ type: Types.ObjectId, ref: "Idea", required: true })
  ideaId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 80 })
  author!: string;

  @Prop({ required: true, trim: true, maxlength: 1000 })
  content!: string;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);
CommentSchema.index({ ideaId: 1, createdAt: 1, _id: 1 });
