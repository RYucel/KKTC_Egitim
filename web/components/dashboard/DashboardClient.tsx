'use client';

import Link from 'next/link';
import clsx from 'clsx';
import AppShell from '@/components/layout/AppShell';
import { useProfile } from '@/components/providers/ProfileProvider';
import { SUBJECTS } from '@/lib/curriculum';
import type { ExamMeta, MasteryStatus } from '@/lib/types';

interface Props {
  exams: ExamMeta[];
}

const STATUS_LABEL: Record<MasteryStatus, { text: string; cls: string }> = {
  unseen: { text: 'Henüz Başlanmadı', cls: 'bg-slate-100 text-slate-500' },
  critical: { text: 'Acil Tekrar', cls: 'bg-rose-100 text-rose-700' },
  needs_work: { text: 'Geliştirilmeli', cls: 'bg-amber-100 text-amber-700' },
  developing: { text: 'İyi Gidiyor', cls: 'bg-blue-100 text-blue-700' },
  strong: { text: 'Çok Güçlü', cls: 'bg-emerald-100 text-emerald-700' },
};

export default function DashboardClient({ exams }: Props) {
  const { analytics, loading } = useProfile();

  const recentExams = exams.filter((e) => e.isMapped).slice(0, 6);
  const totalExamCount = exams.filter((e) => e.isMapped).length;
  const totalPastQuestions = exams.reduce((acc, e) => acc + (e.questionCount || 0), 0);

  const p = analytics?.profile;
  const t = analytics?.totals;
  const weakTopics = (analytics?.recommendedTopics ?? []).slice(0, 4);
  const hasStarted = (t?.totalQuestionsAnswered ?? 0) > 0;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        {/* ── Hero Banner ─────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white p-6 md:p-8 shadow-xl">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3 py-1 rounded-full text-xs font-bold">
                <span>🎯 Hedef:</span>
                <span>{p?.targetCollege ?? 'Türk Maarif Koleji (TMK)'}</span>
                <span className="opacity-60">·</span>
                <span>Seviye {p?.level ?? 1}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Hoş geldin, {p?.name ?? 'KGS Öğrencisi'}! {p?.avatar ?? '🦊'}
              </h1>
              <p className="text-blue-100 text-sm md:text-base font-medium">
                {hasStarted
                  ? `Bugüne kadar ${t?.totalQuestionsAnswered} soru çözdün. Eksik konularına odaklanarak hedef koleje bir adım daha yaklaş!`
                  : `${totalExamCount} gerçek KKTC KGS sınavı (${String(totalPastQuestions).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} çıkmış soru) ve akıllı konu quizleri seni bekliyor.`}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/quiz?mode=weakness&autostart=1"
                  className="bg-white text-blue-700 hover:bg-blue-50 font-extrabold px-5 py-2.5 rounded-xl text-sm shadow-md transition-all hover:-translate-y-0.5"
                >
                  ⚡ Eksik Konu Quizi Başlat
                </Link>
                <Link
                  href="/exams"
                  className="bg-white/15 hover:bg-white/25 text-white border border-white/25 font-extrabold px-5 py-2.5 rounded-xl text-sm transition-all"
                >
                  📚 Eski Sınavları Çöz ({totalExamCount})
                </Link>
                {(t?.activeMistakesCount ?? 0) > 0 && (
                  <Link
                    href="/quiz?mode=mistakes&autostart=1"
                    className="bg-rose-500 hover:bg-rose-400 text-white font-extrabold px-5 py-2.5 rounded-xl text-sm shadow-md transition-all"
                  >
                    🔁 Yanlışlarını Tekrar Çöz ({t?.activeMistakesCount})
                  </Link>
                )}
              </div>
            </div>

            {/* KGP Estimated Score Ring */}
            <div className="flex items-center gap-4 bg-white/15 backdrop-blur rounded-2xl p-4 border border-white/20 self-start lg:self-center">
              <div className="w-20 h-20 rounded-2xl bg-white text-center flex flex-col items-center justify-center shadow-inner">
                <span className="text-2xl font-extrabold text-indigo-700">
                  {loading ? '—' : hasStarted ? t?.estimatedKgpScore : '0'}
                </span>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase">/ 100 KGP</span>
              </div>
              <div className="text-xs space-y-1">
                <p className="font-extrabold text-sm">Tahmini KGP Puanın</p>
                <p className="text-blue-100">Resmi baraj: 50 puan</p>
                <p className="text-blue-100">
                  Çözülen: <strong>{t?.examsCompleted ?? 0}</strong> sınav ·{' '}
                  <strong>{t?.quizzesCompleted ?? 0}</strong> quiz
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 4 Key Stat Cards ────────────────────────────────────────────── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Genel Başarı</p>
            <p className="text-3xl font-extrabold text-blue-600 mt-1">
              %{t?.overallAccuracy ?? 0}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {t?.totalQuestionsAnswered ?? 0} soru yanıtlandı
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Çalışma Serisi</p>
            <p className="text-3xl font-extrabold text-amber-500 mt-1">
              🔥 {p?.streakDays ?? 0} gün
            </p>
            <p className="text-xs text-slate-500 mt-1">{p?.xp ?? 0} XP · Seviye {p?.level ?? 1}</p>
          </div>
          <Link
            href="/mistakes"
            className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-rose-300 shadow-sm transition-colors group"
          >
            <p className="text-xs font-bold text-slate-400 uppercase">Aktif Yanlış Defteri</p>
            <p className="text-3xl font-extrabold text-rose-500 mt-1">
              {t?.activeMistakesCount ?? 0}
            </p>
            <p className="text-xs text-slate-500 mt-1 group-hover:text-rose-600">
              {t?.masteredMistakesCount ?? 0} hata kapatıldı →
            </p>
          </Link>
          <Link
            href="/exams"
            className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-emerald-300 shadow-sm transition-colors group"
          >
            <p className="text-xs font-bold text-slate-400 uppercase">Hazır KGS Arşivi</p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              {totalExamCount}
            </p>
            <p className="text-xs text-slate-500 mt-1 group-hover:text-emerald-600">
              2016–2026 tüm oturumlar →
            </p>
          </Link>
        </section>

        {/* ── Smart Coach: Weak Topics & Subject Progress ─────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 5 Official KGS Subjects */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-800">📊 Ders Bazlı Hazırlık Durumu</h2>
                <p className="text-xs text-slate-500">KKTC MEB resmi 100 soruluk sınav ağırlığına göre</p>
              </div>
              <Link href="/analytics" className="text-xs font-extrabold text-blue-600 hover:underline">
                Tüm Analiz →
              </Link>
            </div>

            <div className="space-y-4">
              {(analytics?.subjects ?? []).map((s) => {
                const def = SUBJECTS[s.subject];
                const st = STATUS_LABEL[s.status];
                return (
                  <div
                    key={s.subject}
                    className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{def.icon}</span>
                        <div>
                          <span className="font-extrabold text-slate-800 text-sm">{def.name}</span>
                          <span className="ml-2 text-[11px] font-bold text-slate-400">
                            ({def.officialCount} soru · {def.session}. Oturum)
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={clsx('text-[11px] font-extrabold px-2 py-0.5 rounded-full', st.cls)}>
                          {s.attempted > 0 ? `%${s.accuracy}` : st.text}
                        </span>
                        <Link
                          href={`/quiz?mode=topic&subject=${s.subject}&autostart=1`}
                          className="text-xs font-extrabold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition-colors"
                        >
                          Quiz Çöz
                        </Link>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={clsx('h-full rounded-full transition-all duration-500', def.color.bar)}
                        style={{ width: `${s.attempted > 0 ? Math.max(6, s.accuracy) : 0}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                      <span>
                        {s.attempted > 0
                          ? `${s.correct} doğru · ${s.wrong} yanlış · ${s.empty} boş`
                          : 'Henüz bu dersten soru çözülmedi'}
                      </span>
                      {s.activeMistakes > 0 && (
                        <Link href={`/mistakes?subject=${s.subject}`} className="text-rose-600 font-bold hover:underline">
                          {s.activeMistakes} aktif hata
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Smart Coach Weak Topics */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-800">🎯 Öncelikli Çalışma Önerileri</h2>
                <p className="text-xs text-slate-500">Zayıf yönlerini kapatmak için en önemli konular</p>
              </div>
            </div>

            <div className="space-y-3 flex-1">
              {weakTopics.map((topic) => {
                const sdef = SUBJECTS[topic.subject];
                const st = STATUS_LABEL[topic.status];
                return (
                  <div
                    key={topic.topicId}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className={clsx('text-[10px] font-extrabold px-2 py-0.5 rounded-full', sdef.color.badge)}>
                          {sdef.icon} {sdef.shortName} · {topic.kgsScope}
                        </span>
                        <h3 className="font-extrabold text-slate-800 text-sm mt-1">
                          {topic.topicName}
                        </h3>
                      </div>
                      <span className={clsx('text-[11px] font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap', st.cls)}>
                        {topic.attempted > 0 ? `%${topic.accuracy}` : 'Yeni'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/quiz?mode=topic&topic=${topic.topicId}&autostart=1`}
                        className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 rounded-xl text-xs transition-colors"
                      >
                        ⚡ Telafi Quizi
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

            <Link
              href="/quiz"
              className="mt-4 w-full text-center bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold py-3 rounded-xl text-sm shadow transition-all"
            >
              Özel Quiz Stüdyosunu Aç →
            </Link>
          </div>
        </section>

        {/* ── Quick Start Past Exams ──────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">📝 En Güncel Eski KGS Sınavları</h2>
              <p className="text-xs text-slate-500">
                Gerçek KKTC MEB kitapçıkları üzerinde tıklanabilir şıklarla 90 dakikalık sınav deneyimi
              </p>
            </div>
            <Link
              href="/exams"
              className="text-sm font-extrabold text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-xl transition-colors"
            >
              Tümünü Gör ({totalExamCount}) →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentExams.map((exam) => {
              const best = analytics?.examBestScores[exam.examId];
              return (
                <Link
                  key={exam.examId}
                  href={`/exam/${encodeURIComponent(exam.examId)}`}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={clsx(
                          'text-xs font-extrabold px-2.5 py-1 rounded-full',
                          exam.kgsType === 'KGS-1'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-violet-100 text-violet-700'
                        )}
                      >
                        {exam.kgsType} · {exam.year}
                      </span>
                      {best ? (
                        <span className="text-xs font-extrabold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                          En İyi: %{best.bestScore}
                        </span>
                      ) : (
                        <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">
                          {exam.questionCount} soru
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-slate-800 text-base mb-2">{exam.title}</h3>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {exam.subjects.map((sid) => {
                        const sdef = SUBJECTS[sid];
                        return (
                          <span
                            key={sid}
                            className={clsx('text-[11px] font-bold px-2 py-0.5 rounded-lg', sdef.color.badge)}
                          >
                            {sdef.icon} {sdef.shortName}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="w-full bg-blue-600 group-hover:bg-blue-700 text-white text-center font-extrabold py-2.5 rounded-xl text-sm transition-colors">
                    {best ? 'Tekrar Çöz →' : 'Sınava Başla →'}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── Recent Activity History ─────────────────────────────────────── */}
        {(analytics?.recentAttempts.length ?? 0) > 0 && (
          <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-800 mb-4">🕒 Son Çözülen Sınavlar &amp; Quizler</h2>
            <div className="divide-y divide-slate-100">
              {analytics!.recentAttempts.slice(0, 6).map((att) => (
                <div key={att.attemptId} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl flex-shrink-0">
                      {att.kind === 'past_exam' ? '📝' : '⚡'}
                    </span>
                    <div className="min-w-0">
                      <p className="font-extrabold text-slate-800 text-sm truncate">{att.title}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(att.completedAt).toLocaleDateString('tr-TR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        · {att.correctCount}D / {att.wrongCount}Y / {att.emptyCount}B
                      </p>
                    </div>
                  </div>
                  <span
                    className={clsx(
                      'text-sm font-extrabold px-3 py-1 rounded-full flex-shrink-0',
                      att.scorePercent >= 75
                        ? 'bg-emerald-100 text-emerald-700'
                        : att.scorePercent >= 50
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-rose-100 text-rose-700'
                    )}
                  >
                    %{att.scorePercent}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
