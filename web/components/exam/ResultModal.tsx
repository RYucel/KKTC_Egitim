'use client';

import Link from 'next/link';
import clsx from 'clsx';
import { SUBJECTS, getTopicName } from '@/lib/curriculum';
import type { OptionKey, Question, SubjectId } from '@/lib/types';

interface Props {
  examTitle: string;
  questions: Question[];
  subjects: SubjectId[];
  answers: Record<number, OptionKey>;
  elapsedSeconds: number;
  saved: boolean;
  onReview: () => void;
}

export default function ResultModal({
  examTitle,
  questions,
  subjects,
  answers,
  elapsedSeconds,
  saved,
  onReview,
}: Props) {
  const total = questions.length;
  const correct = questions.filter((q) => answers[q.question_id] === q.correct_option).length;
  const wrong = questions.filter(
    (q) => answers[q.question_id] && answers[q.question_id] !== q.correct_option
  ).length;
  const empty = total - correct - wrong;

  // Official KKTC KGS scoring: every correct answer counts equally, wrong does NOT deduct right.
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  const emoji = pct >= 85 ? '🏆' : pct >= 65 ? '🎉' : pct >= 50 ? '👍' : '💪';

  // Per-subject breakdown
  const subjectStats = subjects.map((sid) => {
    const qs = questions.filter((q) => q.subject === sid);
    const ok = qs.filter((q) => answers[q.question_id] === q.correct_option).length;
    const acc = qs.length > 0 ? Math.round((ok / qs.length) * 100) : 0;
    return { sid, total: qs.length, ok, acc };
  });

  // Weakest topics in this exam (most mistakes)
  const missByTopic: Record<string, number> = {};
  for (const q of questions) {
    if (answers[q.question_id] !== q.correct_option) {
      missByTopic[q.topic] = (missByTopic[q.topic] ?? 0) + 1;
    }
  }
  const weakTopics = Object.entries(missByTopic)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" />

      <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 md:p-8 text-center animate-bounce-in my-auto">
        <div className="text-5xl mb-2">{emoji}</div>

        <h2 className="text-2xl font-extrabold text-slate-800">{examTitle}</h2>
        <p className="text-xs text-slate-500 mt-1">
          Süre: {mins} dk {secs} sn ·{' '}
          {saved ? 'İlerlemen & Yanlış Defterin kaydedildi ✓' : 'Kaydediliyor…'}
        </p>

        {/* Official KGS Score Circle */}
        <div className="my-5 flex items-center justify-center gap-5">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 flex flex-col items-center justify-center shadow-lg">
            <span className="text-3xl font-extrabold text-white">%{pct}</span>
            <span className="text-[11px] text-blue-100 font-bold">KGS Puanı</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-emerald-50 rounded-2xl px-3 py-2.5">
              <p className="text-xl font-extrabold text-emerald-600">{correct}</p>
              <p className="text-[11px] text-emerald-600 font-bold">Doğru</p>
            </div>
            <div className="bg-rose-50 rounded-2xl px-3 py-2.5">
              <p className="text-xl font-extrabold text-rose-600">{wrong}</p>
              <p className="text-[11px] text-rose-600 font-bold">Yanlış</p>
            </div>
            <div className="bg-slate-50 rounded-2xl px-3 py-2.5">
              <p className="text-xl font-extrabold text-slate-500">{empty}</p>
              <p className="text-[11px] text-slate-400 font-bold">Boş</p>
            </div>
          </div>
        </div>

        {/* Subject Breakdown */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 mb-4 text-left space-y-2.5">
          <p className="text-xs font-extrabold text-slate-500 uppercase">Ders Bazlı Sonuç</p>
          {subjectStats.map((st) => {
            const def = SUBJECTS[st.sid];
            return (
              <div key={st.sid}>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">
                    {def.icon} {def.name}
                  </span>
                  <span className="text-slate-800">
                    {st.ok}/{st.total} (%{st.acc})
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={clsx('h-full rounded-full', def.color.bar)}
                    style={{ width: `${st.acc}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Weak Topics Detected */}
        {weakTopics.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 mb-5 text-left">
            <p className="text-xs font-extrabold text-amber-800 uppercase mb-2">
              🎯 En Çok Hata Yaptığın Konular
            </p>
            <div className="flex flex-wrap gap-1.5">
              {weakTopics.map(([tid, cnt]) => (
                <span
                  key={tid}
                  className="text-xs font-bold bg-white border border-amber-200 text-amber-900 px-2.5 py-1 rounded-full"
                >
                  {getTopicName(tid)} ({cnt})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {weakTopics.length > 0 && (
            <Link
              href={`/quiz?mode=topic&topic=${encodeURIComponent(weakTopics[0][0])}&autostart=1`}
              className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold py-3 rounded-xl transition-colors text-sm shadow"
            >
              ⚡ Eksik Konudan Telafi Quizi Başlat
            </Link>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onReview}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold py-2.5 rounded-xl transition-colors text-sm"
            >
              🔍 Cevapları İncele
            </button>
            <Link
              href="/analytics"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-2.5 rounded-xl transition-colors text-sm text-center block"
            >
              📊 Analizim
            </Link>
          </div>
          <Link
            href="/exams"
            className="text-xs font-bold text-slate-400 hover:text-blue-600 pt-1"
          >
            ← Eski Sınavlar Arşivine Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
