import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsNumber, IsOptional, IsString, Matches, MaxLength, ValidateNested } from 'class-validator';

export const TOPIC_ID = /^[a-z0-9-]{1,60}$/;

const Ids = () =>
  function (target: object, key: string) {
    IsArray()(target, key);
    ArrayMaxSize(300)(target, key);
    IsString({ each: true })(target, key);
    MaxLength(80, { each: true })(target, key);
  };

export class LessonMetaDto {
  @Ids()
  sections!: string[];

  @Ids()
  exercises!: string[];
}

/** Body of PUT /api/progress/:topicId — the full state for one topic. */
export class TopicProgressDto {
  @Ids()
  sections!: string[];

  @Ids()
  exercises!: string[];

  @Ids()
  quizzes!: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => LessonMetaDto)
  meta?: LessonMetaDto;

  /** ms since epoch */
  @IsOptional()
  @IsNumber()
  visitedAt?: number;
}

export class TopicProgressWithIdDto extends TopicProgressDto {
  @IsString()
  @Matches(TOPIC_ID)
  topicId!: string;
}

/** Body of POST /api/progress/merge — guest progress to fold into the account. */
export class MergeProgressDto {
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => TopicProgressWithIdDto)
  topics!: TopicProgressWithIdDto[];
}
