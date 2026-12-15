'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import AppShell from '@/components/layout/AppShell';
import { useProfile } from '@/components/providers/ProfileProvider';
import { SUBJECTS } from '@/lib/curriculum';
import type { ExamMeta, KgsType } from '@/lib/types';

interface Props {
  exams: ExamMeta[];
}

export default function ExamsArchiveClient({ exams }: Props) {
  const { analytics } = useProfile();

  const [typeFilter, setTypeFilter] = useState<'ALL' | KgsType>('ALL');
  const [sessionFilter, setSessionFilter] = useState<'ALL' | 1 | 2>('ALL');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);

  const years = useMemo(
    () => Array.from(new Set(exams.map((e) => e.year))).sort((a, b) => b - a),
    [exams]
  );

  const filtered = useMemo(() => {
    return exams.filter((e) => {
      if (typeFilter !== 'ALL' && e.kgsType !== typeFilter) return false;
      if (sessionFilter !== 'ALL' && e.session !== sessionFilter) return false;
      if (yearFilter !== 'ALL' && String(e.year) !== yearFilter) return false;
      if (onlyUnsolved && analytics?.examBestScores[e.examId]) return false;
      return true;
    });
  }, [exams, typeFilter, sessionFilter, yearFilter, onlyUnsolved, analytics]);

  const solvedCount = exams.filter((e) => analytics?.examBestScores[e.examId]).length;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
              📚 Çıkmış KKTC KGS Sınavları (2016–2026)
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Toplam <strong>{exams.length}</strong> resmi sınav oturumu hazır ·{' '}
              <strong className="text-emerald-600">{solvedCount}</strong> tanesini çözdün.
            </p>
          </div>
          <Link
            href="/quiz?mode=past_topic"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-sm shadow-sm transition-colors self-start md:self-auto"
          >
            🎯 Konuya Göre Çıkmış Soru Çöz
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
          {/* KGS-1 / KGS-2 */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {(['ALL', 'KGS-1', 'KGS-2'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all',
                  typeFilter === t
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                {t === 'ALL' ? 'Tümü' : t}
              </button>
            ))}
          </div>

          {/* Session */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {([
              { val: 'ALL', label: 'Tüm Oturumlar' },
              { val: 1, label: '1. Oturum (Tr-Fen-Sos)' },
              { val: 2, label: '2. Oturum (İng-Mat)' },
            ] as const).map((s) => (
              <button
                key={String(s.val)}
                onClick={() => setSessionFilter(s.val)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all',
                  sessionFilter === s.val
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Year */}
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="ALL">Tüm Yıllar</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer ml-auto">
            <input
              type="checkbox"
              checked={onlyUnsolved}
              onChange={(e) => setOnlyUnsolved(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Sadece çözmediklerim
          </label>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((exam) => {
            const best = analytics?.examBestScores[exam.examId];
            return (
              <div
                key={exam.examId}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={clsx(
                          'text-xs font-extrabold px-2.5 py-1 rounded-full',
                          exam.kgsType === 'KGS-1'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-violet-100 text-violet-700'
                        )}
                      >
                        {exam.kgsType}
                      </span>
                      <span className="text-xs font-extrabold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                        {exam.year}
                      </span>
                    </div>

                    {best ? (
                      <span
                        className={clsx(
                          'text-xs font-extrabold px-2.5 py-1 rounded-full',
                          best.bestScore >= 75
                            ? 'bg-emerald-100 text-emerald-700'
                            : best.bestScore >= 50
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-rose-100 text-rose-700'
                        )}
                      >
                        En İyi: %{best.bestScore} ({best.attempts}x)
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        Hazır ✓
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-slate-800 text-base mb-1">{exam.title}</h3>
                  <p className="text-xs text-slate-500 mb-3">
                    {exam.questionCount} soru · {exam.durationMinutes} dk · {exam.numPages ?? '—'} sayfa
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {exam.subjects.map((sid) => {
                      const def = SUBJECTS[sid];
                      return (
                        <span
                          key={sid}
                          className={clsx('text-[11px] font-bold px-2 py-0.5 rounded-lg', def.color.badge)}
                        >
                          {def.icon} {def.shortName}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/exam/${encodeURIComponent(exam.examId)}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center font-extrabold py-2.5 rounded-xl text-sm transition-colors"
                  >
                    {best ? 'Tekrar Çöz' : 'Sınav Modu'}
                  </Link>
                  <Link
                    href={`/exam/${encodeURIComponent(exam.examId)}?practice=1`}
                    className="px-3.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-extrabold py-2.5 rounded-xl text-xs flex items-center transition-colors"
                    title="Anlık doğru/yanlış kontrolüyle alıştırma modu"
                  >
                    Alıştırma
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400">
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-extrabold text-slate-600">Bu filtreye uygun sınav bulunamadı.</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
