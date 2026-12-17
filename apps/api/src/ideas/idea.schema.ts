import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type IdeaDocument = HydratedDocument<Idea>;

export interface IdeaResponse {
  _id: Types.ObjectId;
  title: string;
  description: string;
  author: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  likesCount: number;
}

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

  createdAt!: Date;
  updatedAt!: Date;
}

export const IdeaSchema = SchemaFactory.createForClass(Idea);
