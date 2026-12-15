'use client';

import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import AppShell from '@/components/layout/AppShell';
import { useProfile } from '@/components/providers/ProfileProvider';
import { SUBJECTS, SUBJECT_LIST, getTopicName } from '@/lib/curriculum';
import type { SubjectId } from '@/lib/types';

export default function MistakesClient() {
  const { getMistakes, markMastered, loading } = useProfile();

  const [subject, setSubject] = useState<'all' | SubjectId>('all');
  const [showMastered, setShowMastered] = useState(false);

  const { mistakes, totalActive, totalMastered } = getMistakes({
    subject,
    includeMastered: showMastered,
  });

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
              🔁 Yanlış Defteri ve Hata Tekrarı
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Eski sınavlarda ve quizlerde yanlış yaptığın veya boş bıraktığın tüm sorular burada toplanır. Doğru çözdükçe defterden silinir!
            </p>
          </div>
          {totalActive > 0 && (
            <Link
              href={
                subject === 'all'
                  ? '/quiz?mode=mistakes&autostart=1'
                  : `/quiz?mode=mistakes&subject=${subject}&autostart=1`
              }
              className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-sm shadow-md transition-colors self-start"
            >
              🎯 Yanlışları Tekrar Çöz ({mistakes.filter((m) => !m.mastered).length})
            </Link>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSubject('all')}
              className={clsx(
                'px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors',
                subject === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              Tümü ({totalActive} aktif)
            </button>
            {SUBJECT_LIST.map((s) => (
              <button
                key={s.id}
                onClick={() => setSubject(s.id)}
                className={clsx(
                  'px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors',
                  subject === s.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {s.icon} {s.shortName}
              </button>
            ))}
          </div>

          <label className="ml-auto flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showMastered}
              onChange={(e) => setShowMastered(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600"
            />
            Kapatılan hataları da göster ({totalMastered})
          </label>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400 font-bold">
            Yanlış defteri yükleniyor…
          </div>
        ) : mistakes.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <div className="text-6xl">🎉</div>
            <h2 className="text-xl font-extrabold text-slate-800">
              {totalActive === 0 ? 'Harika! Bekleyen hatan yok.' : 'Bu derste bekleyen hatan yok!'}
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Yeni bir eski KGS sınavı veya konu quizi çözdüğünde yanlış yaptığın sorular otomatik olarak buraya eklenecek.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/exams"
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-sm"
              >
                📚 Eski Sınav Çöz
              </Link>
              <Link
                href="/quiz"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-5 py-2.5 rounded-xl text-sm"
              >
                ⚡ Quiz Stüdyosu
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {mistakes.map((m) => {
              const sdef = SUBJECTS[m.subject];
              return (
                <div
                  key={m.questionKey}
                  className={clsx(
                    'bg-white rounded-2xl p-5 border shadow-sm transition-all',
                    m.mastered ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={clsx('text-xs font-extrabold px-2.5 py-0.5 rounded-full', sdef.color.badge)}>
                        {sdef.icon} {sdef.name}
                      </span>
                      <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                        {getTopicName(m.topic)}
                      </span>
                      <span className="text-xs font-bold bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded-full">
                        {m.wrongCount} kez hata
                      </span>
                      {m.mastered && (
                        <span className="text-xs font-extrabold bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full">
                          ✓ Ustalaşıldı
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {m.pastExamRef && (
                        <Link
                          href={`/exam/${encodeURIComponent(m.pastExamRef.examId)}?page=${m.pastExamRef.page}&practice=1`}
                          className="text-xs font-extrabold text-blue-600 hover:underline bg-blue-50 px-3 py-1 rounded-lg"
                        >
                          📄 Sınavda Aç (S.{m.pastExamRef.subjectQuestionNo})
                        </Link>
                      )}
                      {!m.mastered && (
                        <button
                          onClick={() => markMastered(m.questionKey)}
                          className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-lg transition-colors"
                        >
                          ✓ Öğrendim
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="font-bold text-slate-800 text-sm mb-2">
                    {m.pastExamRef
                      ? `${m.pastExamRef.examTitle} · ${sdef.name} ${m.pastExamRef.subjectQuestionNo}. Soru (Sayfa ${m.pastExamRef.page})`
                      : m.prompt || m.questionKey}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-bold text-rose-600">
                      Son Cevabın: {m.lastSelectedOption ?? 'Boş'}
                    </span>
                    <span className="font-extrabold text-emerald-700">
                      Doğru Cevap: {m.correctOption}
                    </span>
                  </div>

                  {m.explanation && (
                    <p className="mt-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-3">
                      💡 {m.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
