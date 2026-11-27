import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { CurriculumService } from './curriculum.service';

@Controller('curriculum')
export class CurriculumController {
  constructor(private readonly curriculum: CurriculumService) {}

  /** GET /api/curriculum/phases — the 12-phase roadmap */
  @Get('phases')
  phases() {
    return this.curriculum.phases();
  }

  /** GET /api/curriculum/notes/:slug — raw markdown class notes (e.g. python-types) */
  @Get('notes/:slug')
  async note(@Param('slug') slug: string) {
    const note = await this.curriculum.note(slug);
    if (!note) throw new NotFoundException(`No class notes named "${slug}"`);
    return note;
  }
}
