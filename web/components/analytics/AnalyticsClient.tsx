'use client';

import { useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import AppShell from '@/components/layout/AppShell';
import { useProfile } from '@/components/providers/ProfileProvider';
import { SUBJECTS, SUBJECT_LIST } from '@/lib/curriculum';
import type { MasteryStatus, SubjectId } from '@/lib/types';

const STATUS_BADGE: Record<MasteryStatus, { label: string; cls: string }> = {
  unseen: { label: 'Çözülmedi', cls: 'bg-slate-100 text-slate-500' },
  critical: { label: 'Kritik (<%50)', cls: 'bg-rose-100 text-rose-700' },
  needs_work: { label: 'Geliştirilmeli', cls: 'bg-amber-100 text-amber-700' },
  developing: { label: 'İyi (%70+)', cls: 'bg-blue-100 text-blue-700' },
  strong: { label: 'Ustalaşıldı (%85+)', cls: 'bg-emerald-100 text-emerald-700' },
};

export default function AnalyticsClient() {
  const { analytics, loading } = useProfile();
  const [selectedSubject, setSelectedSubject] = useState<'all' | SubjectId>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'accuracy'>('priority');

  const topics = (analytics?.topics ?? [])
    .filter((t) => selectedSubject === 'all' || t.subject === selectedSubject)
    .sort((a, b) =>
      sortBy === 'priority'
        ? b.priorityScore - a.priorityScore
        : a.accuracy - b.accuracy || b.attempted - a.attempted
    );

  const recentTrend = [...(analytics?.recentAttempts ?? [])].slice(0, 12).reverse();

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
              📊 Zayıf Yönler ve Eksik Konu Analizi
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Resmi KKTC MEB 5. Sınıf KGS-1 ve KGS-2 müfredatındaki tüm 35 konu başlığına göre performans haritan.
            </p>
          </div>
          <Link
            href="/quiz?mode=weakness&autostart=1"
            className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl text-sm shadow-sm transition-colors self-start"
          >
            ⚡ Zayıf Konulardan Hemen Quiz Üret
          </Link>
        </div>

        {/* Top Summary Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Subject Breakdown */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-800 mb-4">Ders Bazlı Ustalık</h2>
            <div className="space-y-4">
              {(analytics?.subjects ?? []).map((s) => {
                const def = SUBJECTS[s.subject];
                return (
                  <div key={s.subject}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-extrabold text-slate-700 flex items-center gap-2">
                        <span>{def.icon}</span>
                        <span>{def.name}</span>
                        <span className="text-xs font-semibold text-slate-400">
                          ({s.correct}/{s.attempted} doğru)
                        </span>
                      </span>
                      <span className="font-extrabold text-slate-800">
                        {s.attempted > 0 ? `%${s.accuracy}` : '—'}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={clsx('h-full rounded-full transition-all duration-500', def.color.bar)}
                        style={{ width: `${s.attempted > 0 ? Math.max(4, s.accuracy) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Score Trend Bar Chart */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-800">Puan Gelişim Grafiği</h2>
              <span className="text-xs font-bold text-slate-400">Son {recentTrend.length} deneme</span>
            </div>

            {recentTrend.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 py-8">
                <span className="text-4xl mb-2">📈</span>
                <p className="text-sm font-bold text-slate-600">Henüz deneme kaydı yok</p>
                <p className="text-xs mt-1">
                  İlk sınavını veya quizini tamamladığında gelişim grafiğin burada oluşacak.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex items-end gap-2 pt-6 pb-2 min-h-[180px] relative">
                {/* 50% threshold dashed line */}
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-amber-400 pointer-events-none"
                  style={{ bottom: 'calc(50% + 22px)' }}
                >
                  <span className="text-[10px] font-bold text-amber-600 bg-white px-1 -mt-2 inline-block">
                    50 Baraj
                  </span>
                </div>

                {recentTrend.map((att, idx) => (
                  <div key={att.attemptId} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-[10px] font-extrabold text-slate-600">
                      %{att.scorePercent}
                    </span>
                    <div className="w-full bg-slate-100 rounded-t-lg h-32 flex items-end overflow-hidden">
                      <div
                        className={clsx(
                          'w-full rounded-t-lg transition-all',
                          att.scorePercent >= 75
                            ? 'bg-emerald-500'
                            : att.scorePercent >= 50
                            ? 'bg-blue-500'
                            : 'bg-rose-500'
                        )}
                        style={{ height: `${Math.max(8, att.scorePercent)}%` }}
                        title={`${att.title}: %${att.scorePercent}`}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Full 35-Topic Curriculum Mastery Matrix */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-800">
              🎯 Konu Bazlı Eksik Haritası ({topics.length} Konu)
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => setSelectedSubject('all')}
                  className={clsx(
                    'px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors',
                    selectedSubject === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  )}
                >
                  Tümü
                </button>
                {SUBJECT_LIST.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSubject(s.id)}
                    className={clsx(
                      'px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors',
                      selectedSubject === s.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {s.icon} {s.shortName}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'priority' | 'accuracy')}
                className="border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-600 bg-slate-50"
              >
                <option value="priority">Önceliğe Göre Sırala</option>
                <option value="accuracy">En Düşük Başarıya Göre</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 font-bold">Analiz yükleniyor…</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topics.map((topic) => {
                const sdef = SUBJECTS[topic.subject];
                const badge = STATUS_BADGE[topic.status];
                return (
                  <div
                    key={topic.topicId}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-blue-300 bg-slate-50/40 hover:bg-white transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={clsx('text-[10px] font-extrabold px-2 py-0.5 rounded-full', sdef.color.badge)}>
                            {sdef.icon} {sdef.shortName}
                          </span>
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                            {topic.kgsScope}
                          </span>
                        </div>
                        <span className={clsx('text-[11px] font-extrabold px-2 py-0.5 rounded-full', badge.cls)}>
                          {badge.label}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-slate-800 text-sm">{topic.topicName}</h3>

                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={clsx(
                              'h-full rounded-full',
                              topic.attempted === 0
                                ? 'bg-slate-300'
                                : topic.accuracy < 50
                                ? 'bg-rose-500'
                                : topic.accuracy < 70
                                ? 'bg-amber-500'
                                : topic.accuracy < 85
                                ? 'bg-blue-500'
                                : 'bg-emerald-500'
                            )}
                            style={{ width: `${topic.attempted > 0 ? Math.max(6, topic.accuracy) : 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-extrabold text-slate-700 w-10 text-right">
                          {topic.attempted > 0 ? `%${topic.accuracy}` : '—'}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 mt-1">
                        {topic.attempted > 0
                          ? `${topic.attempted} soru: ${topic.correct}D · ${topic.wrong}Y · ${topic.empty}B`
                          : 'Henüz bu konudan soru çözülmedi'}
                        {topic.activeMistakes > 0 && (
                          <span className="text-rose-600 font-bold ml-2">
                            · {topic.activeMistakes} aktif hata
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`/quiz?mode=topic&topic=${topic.topicId}&autostart=1`}
                        className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded-xl text-xs transition-colors"
                      >
                        ⚡ Konu Quizi
                      </Link>
                      <Link
                        href={`/quiz?mode=past_topic&topic=${topic.topicId}&autostart=1`}
                        className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 rounded-xl text-xs transition-colors"
                      >
                        📄 Çıkmış Sorular
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
