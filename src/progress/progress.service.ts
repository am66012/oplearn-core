import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { TopicProgressDto, TopicProgressWithIdDto } from './progress.dto';
import { Progress, ProgressDocument } from './progress.schema';

export interface TopicProgressView {
  topicId: string;
  sections: string[];
  exercises: string[];
  quizzes: string[];
  meta?: { sections: string[]; exercises: string[] };
  visitedAt?: number;
}

const view = (d: ProgressDocument): TopicProgressView => ({
  topicId: d.topicId,
  sections: d.sections,
  exercises: d.exercises,
  quizzes: d.quizzes,
  meta: d.meta ? { sections: d.meta.sections, exercises: d.meta.exercises } : undefined,
  visitedAt: d.visitedAt?.getTime(),
});

const union = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])];

@Injectable()
export class ProgressService {
  constructor(@InjectModel(Progress.name) private readonly progress: Model<Progress>) {}

  async list(userId: string): Promise<TopicProgressView[]> {
    const docs = await this.progress.find({ userId: new Types.ObjectId(userId) }).exec();
    return docs.map(view);
  }

  /** Replace one topic's state (the client always sends the full topic). */
  async put(userId: string, topicId: string, dto: TopicProgressDto): Promise<TopicProgressView> {
    const doc = await this.progress
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId), topicId },
        {
          $set: {
            sections: dto.sections,
            exercises: dto.exercises,
            quizzes: dto.quizzes,
            ...(dto.meta ? { meta: dto.meta } : {}),
            ...(dto.visitedAt ? { visitedAt: new Date(dto.visitedAt) } : {}),
          },
        },
        { upsert: true, new: true },
      )
      .exec();
    return view(doc!);
  }

  /**
   * Fold guest progress into the account: done-items are unioned (nothing is ever lost),
   * the newest visit wins, and meta comes from whichever side visited last.
   */
  async merge(userId: string, topics: TopicProgressWithIdDto[]): Promise<TopicProgressView[]> {
    const uid = new Types.ObjectId(userId);
    const existing = new Map((await this.progress.find({ userId: uid }).exec()).map((d) => [d.topicId, d]));
    for (const t of topics) {
      const cur = existing.get(t.topicId);
      const curVisit = cur?.visitedAt?.getTime() ?? 0;
      const newer = (t.visitedAt ?? 0) >= curVisit;
      await this.progress.updateOne(
        { userId: uid, topicId: t.topicId },
        {
          $set: {
            sections: union(cur?.sections, t.sections),
            exercises: union(cur?.exercises, t.exercises),
            quizzes: union(cur?.quizzes, t.quizzes),
            meta: (newer ? t.meta : cur?.meta) ?? cur?.meta ?? t.meta,
            visitedAt: new Date(Math.max(curVisit, t.visitedAt ?? 0) || Date.now()),
          },
        },
        { upsert: true },
      );
    }
    return this.list(userId);
  }

  async reset(userId: string): Promise<void> {
    await this.progress.deleteMany({ userId: new Types.ObjectId(userId) }).exec();
  }
}
