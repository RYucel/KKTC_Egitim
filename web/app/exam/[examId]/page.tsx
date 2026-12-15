import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { readBuildTimeCatalog } from '@/lib/build-catalog';

const ExamViewer = dynamic(() => import('@/components/exam/ExamViewer'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center text-blue-500 font-bold gap-2">
      <span className="animate-spin text-3xl">⟳</span>
      <span>Sınav kitapçığı hazırlanıyor…</span>
    </div>
  ),
});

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
