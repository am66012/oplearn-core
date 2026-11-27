import { Injectable } from '@nestjs/common';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';

export interface Phase {
  id: string;
  number: number;
  title: string;
  weeks: string;
  doc: string | null;
}

/** Roadmap mirrored from AMJ/README.md. */
const PHASES: Phase[] = [
  { id: 'setup', number: 0, title: 'Setup', weeks: '1', doc: null },
  { id: 'python-for-ml', number: 1, title: 'Python for ML', weeks: '1–4', doc: '01-python-for-ml.md' },
  { id: 'math-and-statistics', number: 2, title: 'Math & Statistics', weeks: '2–6', doc: '02-math-and-statistics.md' },
  { id: 'dsa', number: 3, title: 'DSA', weeks: '1–8', doc: '03-dsa.md' },
  { id: 'sql', number: 4, title: 'SQL', weeks: '3–6', doc: '04-sql.md' },
  { id: 'classical-ml', number: 5, title: 'Classical ML', weeks: '5–8', doc: '05-classical-ml.md' },
  { id: 'deep-learning', number: 6, title: 'Deep Learning (PyTorch)', weeks: '9–14', doc: '06-deep-learning-pytorch.md' },
  { id: 'nlp-cv', number: 7, title: 'NLP or CV Track', weeks: '13–16', doc: '07a-nlp-track.md' },
  { id: 'llms', number: 8, title: 'LLMs & GenAI', weeks: '15–18', doc: '08-llms-and-genai.md' },
  { id: 'mlops', number: 9, title: 'MLOps & Deployment', weeks: '17–20', doc: '09-mlops-and-deployment.md' },
  { id: 'ml-system-design', number: 10, title: 'ML System Design', weeks: '19–24', doc: '10-ml-system-design.md' },
  { id: 'behavioral', number: 11, title: 'Behavioral & Resume', weeks: '19–24', doc: '11-behavioral-and-resume.md' },
  { id: 'react-refresh', number: 12, title: 'React/JS Refresh', weeks: 'Ongoing', doc: '12-react-js-html-css-refresh.md' },
];

@Injectable()
export class CurriculumService {
  // AMJ-CORE sits next to AMJ/, which holds the source notes.
  private readonly notesDir = path.resolve(process.env.AMJ_CONTENT_DIR ?? path.join(process.cwd(), '..', 'AMJ'), 'classnotes');

  phases(): Phase[] {
    return PHASES;
  }

  async note(slug: string): Promise<{ slug: string; markdown: string } | null> {
    if (!/^[a-z0-9-]+$/.test(slug)) return null; // no path traversal
    try {
      const markdown = await fs.readFile(path.join(this.notesDir, `${slug}.md`), 'utf8');
      return { slug, markdown };
    } catch {
      return null;
    }
  }
}
