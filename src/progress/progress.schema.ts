import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ _id: false })
export class LessonMeta {
  @Prop({ type: [String], default: [] })
  sections!: string[];

  @Prop({ type: [String], default: [] })
  exercises!: string[];
}

/** One document per (user, topic): which sections/exercises/quizzes are done. */
@Schema({ timestamps: true, collection: 'progress' })
export class Progress {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  topicId!: string;

  @Prop({ type: [String], default: [] })
  sections!: string[];

  @Prop({ type: [String], default: [] })
  exercises!: string[];

  @Prop({ type: [String], default: [] })
  quizzes!: string[];

  @Prop({ type: LessonMeta })
  meta?: LessonMeta;

  @Prop()
  visitedAt?: Date;
}

export type ProgressDocument = HydratedDocument<Progress>;
export const ProgressSchema = SchemaFactory.createForClass(Progress);
ProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true });
