import fs from 'fs';
import path from 'path';
import type { ExamMeta } from './types';

export function readBuildTimeCatalog(): ExamMeta[] {
  const idxPath = path.resolve(process.cwd(), '..', 'data', 'hotspots_index.json');
  if (!fs.existsSync(idxPath)) return [];
  const raw = JSON.parse(fs.readFileSync(idxPath, 'utf-8'));
  return (raw.catalog || []) as ExamMeta[];
}
