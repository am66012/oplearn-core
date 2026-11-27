import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import type { PublicUser } from '../users/user.schema';
import { MergeProgressDto, TOPIC_ID, TopicProgressDto } from './progress.dto';
import { ProgressService } from './progress.service';

/** Progress is always scoped to the signed-in user — there is no way to read another user's. */
@Controller('progress')
@UseGuards(AuthGuard('jwt'))
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  /** GET /api/progress → { topics: [...] } */
  @Get()
  async list(@CurrentUser() user: PublicUser) {
    return { topics: await this.progress.list(user.id) };
  }

  /** PUT /api/progress/:topicId → the saved topic */
  @Put(':topicId')
  put(@CurrentUser() user: PublicUser, @Param('topicId') topicId: string, @Body() dto: TopicProgressDto) {
    if (!TOPIC_ID.test(topicId)) throw new BadRequestException('Invalid topic id');
    return this.progress.put(user.id, topicId, dto);
  }

  /** POST /api/progress/merge → { topics: [...] } after folding in guest progress */
  @Post('merge')
  @HttpCode(200)
  async merge(@CurrentUser() user: PublicUser, @Body() dto: MergeProgressDto) {
    return { topics: await this.progress.merge(user.id, dto.topics) };
  }

  /** DELETE /api/progress → wipes this user's progress */
  @Delete()
  @HttpCode(204)
  reset(@CurrentUser() user: PublicUser) {
    return this.progress.reset(user.id);
  }
}
