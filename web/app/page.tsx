import DashboardClient from '@/components/dashboard/DashboardClient';
import { readBuildTimeCatalog } from '@/lib/build-catalog';

export default function HomePage() {
  const exams = readBuildTimeCatalog();
  return <DashboardClient exams={exams} />;
}
