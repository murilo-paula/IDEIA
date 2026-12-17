import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type IdeaDocument = HydratedDocument<Idea>;

@Schema({ timestamps: true, versionKey: false })
export class Idea {
  @Prop({ required: true, trim: true, maxlength: 120 })
  title!: string;

  @Prop({ required: true, trim: true, maxlength: 3000 })
  description!: string;

  @Prop({ required: true, trim: true, maxlength: 80 })
  author!: string;

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ type: Number, default: 0, min: 0 })
  likesCount!: number;
}

export const IdeaSchema = SchemaFactory.createForClass(Idea);
