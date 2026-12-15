import { Suspense } from 'react';
import QuizStudioClient from '@/components/quiz/QuizStudioClient';

export const metadata = {
  title: 'Akıllı Quiz Stüdyosu | KGS Hazırlık',
};

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-400 font-bold">
          Quiz Stüdyosu yükleniyor…
        </div>
      }
    >
      <QuizStudioClient />
    </Suspense>
  );
}
