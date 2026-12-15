import { Suspense } from 'react';
import ExamViewer from '@/components/exam/ExamViewer';
import { readBuildTimeCatalog } from '@/lib/build-catalog';

export function generateStaticParams() {
  return readBuildTimeCatalog().map((e) => ({ examId: e.examId }));
}

export default function ExamPage({ params }: { params: { examId: string } }) {
  const examId = decodeURIComponent(params.examId);
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-400 font-bold">
          Sınav yükleniyor…
        </div>
      }
    >
      <ExamViewer examId={examId} />
    </Suspense>
  );
}
