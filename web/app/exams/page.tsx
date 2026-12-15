import ExamsArchiveClient from '@/components/exams/ExamsArchiveClient';
import { readBuildTimeCatalog } from '@/lib/build-catalog';

export const metadata = {
  title: 'Eski KGS Sınavları (2016–2026) | KGS Hazırlık',
};

export default function ExamsPage() {
  const exams = readBuildTimeCatalog();
  return <ExamsArchiveClient exams={exams} />;
}
