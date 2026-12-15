'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import dynamic from 'next/dynamic';
import AppShell from '@/components/layout/AppShell';
import { useProfile } from '@/components/providers/ProfileProvider';

const PdfQuestionCrop = dynamic(() => import('./PdfQuestionCrop'), {
  ssr: false,
  loading: () => (
    <div className="h-48 flex items-center justify-center text-blue-500 font-bold text-sm">
      Kitapçık sorusu yükleniyor…
    </div>
  ),
});
import { SUBJECTS, SUBJECT_LIST, TOPICS, getTopicName } from '@/lib/curriculum';
import { generateClientAdaptiveQuiz } from '@/lib/client-quiz-engine';
import type {
  AttemptRecord,
  GeneratedQuiz,
  OptionKey,
  QuestionResultEntry,
  QuizMode,
  SubjectId,
} from '@/lib/types';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

const MODES: Array<{ id: QuizMode; icon: string; title: string; desc: string }> = [
  {
    id: 'weakness',
    icon: '🎯',
    title: 'Zayıf Konu Telafi',
    desc: 'Analizine göre en eksik olduğun konulardan akıllı karma quiz üretir.',
  },
  {
    id: 'topic',
    icon: '📚',
    title: 'Ders / Konu Quizi',
    desc: 'Seçtiğin ders ve alt konulardan 850+ banka sorusu + yeni sorular.',
  },
  {
    id: 'past_topic',
    icon: '📄',
    title: 'Çıkmış Sorular (Konulu)',
    desc: '2016–2026 gerçek KGS kitapçıklarından seçtiğin konunun soruları.',
  },
  {
    id: 'mixed',
    icon: '⚡',
    title: 'Karma Mini Deneme',
    desc: '5 dersten resmi KGS ağırlıklarına göre hazırlanmış hızlı deneme.',
  },
  {
    id: 'mistakes',
    icon: '🔁',
    title: 'Yanlış Defteri Tekrarı',
    desc: 'Daha önce yanlış yaptığın soruları tekrar çöz ve defterden temizle.',
  },
];

export default function QuizStudioClient() {
  const searchParams = useSearchParams();
  const { profileId, analytics, saveAttempt } = useProfile();

  const [mode, setMode] = useState<QuizMode>('weakness');
  const [selectedSubject, setSelectedSubject] = useState<'all' | SubjectId>('all');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [sourceMix, setSourceMix] = useState<'both' | 'new' | 'past'>('both');
  const [instantFeedback, setInstantFeedback] = useState<boolean>(true);

  const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [finished, setFinished] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const startedAtRef = useRef<number>(Date.now());
  const autoStartedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!quiz || finished) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [quiz, finished]);

  const startQuiz = useCallback(
    async (override?: {
      mode?: QuizMode;
      subjects?: SubjectId[];
      topics?: string[];
      count?: number;
      includePastExam?: boolean;
      includeNewQuestions?: boolean;
    }) => {
      setGenerating(true);
      setErrorMsg('');
      const targetMode = override?.mode ?? mode;
      const subjectsPayload =
        override?.subjects ?? (selectedSubject !== 'all' ? [selectedSubject] : undefined);
      const topicsPayload =
        override?.topics ?? (selectedTopics.length > 0 ? selectedTopics : undefined);

      try {
        const data = await generateClientAdaptiveQuiz({
          profileId,
          mode: targetMode,
          subjects: subjectsPayload,
          topics: topicsPayload,
          count: override?.count ?? questionCount,
          includePastExam:
            override?.includePastExam ??
            (targetMode === 'past_topic' ? true : sourceMix !== 'new'),
          includeNewQuestions:
            override?.includeNewQuestions ??
            (targetMode === 'past_topic' ? false : sourceMix !== 'past'),
        });

        if (!data.questions || data.questions.length === 0) {
          setErrorMsg(
            targetMode === 'mistakes'
              ? 'Yanlış defterinde aktif hata bulunmuyor! Önce bir sınav veya konu quizi çözebilirsin.'
              : 'Bu kriterlere uygun soru bulunamadı. Farklı bir konu veya ders dene.'
          );
          return;
        }
        setQuiz(data);
        setCurrentIdx(0);
        setAnswers({});
        setFinished(false);
        startedAtRef.current = Date.now();
        setElapsedSec(0);
      } catch (e) {
        setErrorMsg(e instanceof Error ? e.message : 'Quiz oluşturulamadı.');
      } finally {
        setGenerating(false);
      }
    },
    [mode, selectedSubject, selectedTopics, questionCount, sourceMix, profileId]
  );

  useEffect(() => {
    if (autoStartedRef.current) return;
    const qMode = searchParams.get('mode') as QuizMode | null;
    const qSubj = searchParams.get('subject') as SubjectId | null;
    const qTopic = searchParams.get('topic');
    const auto = searchParams.get('autostart') === '1';

    if (qMode && MODES.some((m) => m.id === qMode)) setMode(qMode);
    if (qSubj && SUBJECTS[qSubj]) setSelectedSubject(qSubj);
    if (qTopic) setSelectedTopics([qTopic]);

    if (auto) {
      autoStartedRef.current = true;
      startQuiz({
        mode: qMode && MODES.some((m) => m.id === qMode) ? qMode : 'weakness',
        subjects: qSubj && SUBJECTS[qSubj] ? [qSubj] : undefined,
        topics: qTopic ? [qTopic] : undefined,
        count: 10,
      });
    }
  }, [searchParams, startQuiz]);

  const availableTopics = useMemo(() => {
    if (selectedSubject === 'all') return TOPICS;
    return TOPICS.filter((t) => t.subject === selectedSubject);
  }, [selectedSubject]);

  const toggleTopic = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const handleSelectOption = (questionId: string, opt: OptionKey) => {
    if (finished) return;
    if (instantFeedback && answers[questionId]) return;
    setAnswers((prev) => ({ ...prev, [questionId]: opt }));
  };

  const handleFinishQuiz = () => {
    if (!quiz || finished) return;
    setFinished(true);

    const results: QuestionResultEntry[] = quiz.questions.map((q) => {
      const sel = answers[q.id] ?? null;
      return {
        questionKey: q.id,
        source: q.source,
        subject: q.subject,
        topic: q.topic,
        selectedOption: sel,
        correctOption: q.correct_option,
        isCorrect: sel === q.correct_option,
        passage: q.passage,
        prompt: q.prompt,
        options: q.options,
        explanation: q.explanation,
        pastExamRef: q.pastExamRef,
      };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const emptyCount = results.filter((r) => r.selectedOption === null).length;
    const wrongCount = results.length - correctCount - emptyCount;
    const scorePercent =
      results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

    const attempt: AttemptRecord = {
      attemptId: `att_${quiz.quizId}`,
      kind: 'quiz',
      mode: quiz.mode,
      title: quiz.title,
      completedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, Math.floor((Date.now() - startedAtRef.current) / 1000)),
      totalQuestions: results.length,
      correctCount,
      wrongCount,
      emptyCount,
      scorePercent,
      results,
    };

    saveAttempt(attempt);
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (quiz && finished) {
    const total = quiz.questions.length;
    const correct = quiz.questions.filter((q) => answers[q.id] === q.correct_option).length;
    const empty = quiz.questions.filter((q) => !answers[q.id]).length;
    const wrong = total - correct - empty;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const weakInQuiz = Array.from(
      new Set(
        quiz.questions
          .filter((q) => answers[q.id] !== q.correct_option)
          .map((q) => q.topic)
      )
    );

    return (
      <AppShell>
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-4">
            <div className="text-6xl">
              {pct >= 85 ? '🏆' : pct >= 65 ? '🎉' : pct >= 50 ? '👍' : '💪'}
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800">{quiz.title} Tamamlandı!</h1>
            <p className="text-sm text-slate-500">
              Süre: {fmtTime(elapsedSec)} · İlerlemen ve yanlış defterin güncellendi ✓
            </p>

            <div className="flex items-center justify-center py-2">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex flex-col items-center justify-center shadow-lg">
                <span className="text-3xl font-extrabold">%{pct}</span>
                <span className="text-xs text-blue-100 font-bold">Başarı</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="bg-emerald-50 rounded-2xl p-3">
                <p className="text-2xl font-extrabold text-emerald-600">{correct}</p>
                <p className="text-xs font-bold text-emerald-600">Doğru</p>
              </div>
              <div className="bg-rose-50 rounded-2xl p-3">
                <p className="text-2xl font-extrabold text-rose-600">{wrong}</p>
                <p className="text-xs font-bold text-rose-600">Yanlış</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-3">
                <p className="text-2xl font-extrabold text-slate-500">{empty}</p>
                <p className="text-xs font-bold text-slate-400">Boş</p>
              </div>
            </div>

            {weakInQuiz.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-left max-w-xl mx-auto">
                <p className="text-xs font-extrabold text-amber-800 uppercase mb-2">
                  🎯 Tekrar Etmen Gereken Konular
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {weakInQuiz.map((tid) => (
                    <span
                      key={tid}
                      className="text-xs font-bold bg-white text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full"
                    >
                      {getTopicName(tid)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-3">
              {weakInQuiz.length > 0 && (
                <button
                  onClick={() =>
                    startQuiz({
                      mode: 'topic',
                      topics: weakInQuiz,
                      count: Math.min(10, Math.max(5, weakInQuiz.length * 3)),
                    })
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-3 rounded-xl text-sm shadow transition-colors"
                >
                  ⚡ Eksik Konulardan Yeni Quiz Üret
                </button>
              )}
              <button
                onClick={() => setQuiz(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-5 py-3 rounded-xl text-sm transition-colors"
              >
                Yeni Quiz Ayarla
              </button>
              <Link
                href="/analytics"
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold px-5 py-3 rounded-xl text-sm transition-colors"
              >
                📊 Analizimi Gör
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-extrabold text-slate-800">🔍 Soru ve Çözüm İncelemesi</h2>
            {quiz.questions.map((q, idx) => {
              const sel = answers[q.id];
              const isOk = sel === q.correct_option;
              const sdef = SUBJECTS[q.subject];
              return (
                <div
                  key={q.id}
                  className={clsx(
                    'p-4 rounded-2xl border',
                    isOk ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-700 text-sm">#{idx + 1}</span>
                      <span className={clsx('text-[11px] font-extrabold px-2 py-0.5 rounded-full', sdef.color.badge)}>
                        {sdef.icon} {sdef.shortName}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{getTopicName(q.topic)}</span>
                    </div>
                    <span
                      className={clsx(
                        'text-xs font-extrabold px-2.5 py-0.5 rounded-full',
                        isOk ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                      )}
                    >
                      {isOk ? 'Doğru ✓' : sel ? `Yanlış (${sel} → ${q.correct_option})` : `Boş (Doğru: ${q.correct_option})`}
                    </span>
                  </div>
                  {q.passage && (
                    <div className="text-xs text-slate-600 bg-white/80 rounded-xl p-3 border border-slate-200 mb-2 italic whitespace-pre-line">
                      {q.passage}
                    </div>
                  )}
                  <p className="text-sm font-bold text-slate-800 whitespace-pre-line mb-2">{q.prompt}</p>
                  {q.source !== 'past_exam' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs mb-2">
                      {OPTION_KEYS.map((k) => (
                        <div
                          key={k}
                          className={clsx(
                            'px-3 py-1.5 rounded-lg border font-semibold',
                            k === q.correct_option
                              ? 'bg-emerald-100 border-emerald-400 text-emerald-900 font-extrabold'
                              : k === sel
                              ? 'bg-rose-100 border-rose-400 text-rose-900'
                              : 'bg-white border-slate-200 text-slate-600'
                          )}
                        >
                          {k}) {q.options[k]}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-slate-600 bg-white rounded-xl p-3 border border-slate-200">
                    💡 <strong>Çözüm:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </AppShell>
    );
  }

  if (quiz) {
    const q = quiz.questions[currentIdx];
    const selected = answers[q.id];
    const showExplain = instantFeedback && Boolean(selected);
    const sdef = SUBJECTS[q.subject];
    const answeredCount = Object.keys(answers).length;

    return (
      <AppShell>
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-extrabold text-slate-800 text-base">{quiz.title}</h1>
              <p className="text-xs text-slate-500">
                Soru {currentIdx + 1} / {quiz.questions.length} · Cevaplanan: {answeredCount}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-extrabold bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl font-mono">
                ⏱ {fmtTime(elapsedSec)}
              </span>
              <button
                onClick={handleFinishQuiz}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs shadow transition-colors"
              >
                Quizi Bitir ✓
              </button>
              <button
                onClick={() => setQuiz(null)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700 px-2"
              >
                Çık
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quiz.questions.map((item, idx) => {
              const ans = answers[item.id];
              const isCur = idx === currentIdx;
              const isOk = instantFeedback && ans && ans === item.correct_option;
              const isBad = instantFeedback && ans && ans !== item.correct_option;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={clsx(
                    'w-9 h-9 rounded-xl text-xs font-extrabold border-2 transition-all',
                    isCur && 'ring-2 ring-offset-1 ring-blue-500 scale-105',
                    isOk
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : isBad
                      ? 'bg-rose-500 text-white border-rose-600'
                      : ans
                      ? 'bg-blue-600 text-white border-blue-700'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-blue-300'
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={clsx('text-xs font-extrabold px-3 py-1 rounded-full', sdef.color.badge)}>
                {sdef.icon} {sdef.name}
              </span>
              <span className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                {getTopicName(q.topic)}
              </span>
              <span className="text-[11px] font-extrabold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full ml-auto">
                {q.source === 'past_exam'
                  ? '📄 Çıkmış KGS Sorusu'
                  : q.source === 'generated'
                  ? '✨ Yeni Üretilen Soru'
                  : '📘 Müfredat Soru Bankası'}
              </span>
            </div>

            {q.source === 'past_exam' && q.pastExamRef ? (
              <PdfQuestionCrop
                pdfFilename={q.pastExamRef.pdfFilename}
                page={q.pastExamRef.page}
                questionBox={q.pastExamRef.questionBox}
                examTitle={q.pastExamRef.examTitle}
              />
            ) : (
              <div className="space-y-3">
                {q.passage && (
                  <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    <p className="text-[11px] font-extrabold text-amber-800 uppercase mb-1">
                      📖 Okuma Metni
                    </p>
                    {q.passage}
                  </div>
                )}
                <div className="text-base md:text-lg font-bold text-slate-800 leading-relaxed whitespace-pre-line bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  {q.prompt}
                </div>
              </div>
            )}

            <div className={clsx('grid gap-3', q.source === 'past_exam' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1')}>
              {OPTION_KEYS.map((opt) => {
                const isSel = selected === opt;
                const isCorrectOpt = opt === q.correct_option;

                let btnCls = 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-800';
                if (showExplain) {
                  if (isCorrectOpt) {
                    btnCls = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200';
                  } else if (isSel) {
                    btnCls = 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-200';
                  } else {
                    btnCls = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
                  }
                } else if (isSel) {
                  btnCls = 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-200';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(q.id, opt)}
                    className={clsx(
                      'w-full text-left p-4 rounded-2xl border-2 font-bold text-sm transition-all flex items-center gap-3',
                      btnCls
                    )}
                  >
                    <span
                      className={clsx(
                        'w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0',
                        showExplain && isCorrectOpt
                          ? 'bg-emerald-500 text-white'
                          : showExplain && isSel
                          ? 'bg-rose-500 text-white'
                          : isSel
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      )}
                    >
                      {opt}
                    </span>
                    <span className="flex-1">{q.options[opt]}</span>
                  </button>
                );
              })}
            </div>

            {showExplain && (
              <div
                className={clsx(
                  'rounded-2xl p-4 border text-sm animate-bounce-in',
                  selected === q.correct_option
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                )}
              >
                <p className="font-extrabold mb-1">
                  {selected === q.correct_option
                    ? '🎉 Harika! Doğru yanıtladın!'
                    : `💡 Doğru cevap ${q.correct_option} seçeneği.`}
                </p>
                <p className="text-xs md:text-sm leading-relaxed">{q.explanation}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-extrabold rounded-xl text-sm transition-colors"
              >
                ◀ Önceki
              </button>

              {currentIdx < quiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-sm shadow transition-colors"
                >
                  Sonraki Soru ▶
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishQuiz}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-sm shadow transition-colors"
                >
                  Sonuçları Gör ✓
                </button>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
            ⚡ Akıllı KGS Quiz Stüdyosu
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            850+ müfredat sorusu, sınırsız yeni Matematik soruları ve 2016–2026 gerçek çıkmış KGS soruları ile zayıf konularını kapat.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setErrorMsg('');
              }}
              className={clsx(
                'text-left p-4 rounded-2xl border-2 transition-all',
                mode === m.id
                  ? 'bg-blue-50 border-blue-600 shadow-md'
                  : 'bg-white border-slate-200 hover:border-blue-300'
              )}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-2xl">{m.icon}</span>
                {m.id === 'mistakes' && (analytics?.totals.activeMistakesCount ?? 0) > 0 && (
                  <span className="text-[11px] font-extrabold bg-rose-500 text-white px-2 py-0.5 rounded-full">
                    {analytics?.totals.activeMistakesCount} hata
                  </span>
                )}
              </div>
              <h2 className="font-extrabold text-slate-800 text-sm">{m.title}</h2>
              <p className="text-xs text-slate-500 mt-1 leading-snug">{m.desc}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
          {(mode === 'topic' || mode === 'past_topic' || mode === 'mistakes') && (
            <div>
              <label className="text-xs font-extrabold text-slate-500 uppercase block mb-2">
                Ders Seç
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('all');
                    setSelectedTopics([]);
                  }}
                  className={clsx(
                    'px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors',
                    selectedSubject === 'all'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                  )}
                >
                  Tüm Dersler
                </button>
                {SUBJECT_LIST.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubject(s.id);
                      setSelectedTopics([]);
                    }}
                    className={clsx(
                      'px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-colors',
                      selectedSubject === s.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                    )}
                  >
                    {s.icon} {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(mode === 'topic' || mode === 'past_topic') && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold text-slate-500 uppercase">
                  Alt Konu Seç (İsteğe Bağlı · Boş bırakırsan tüm konular)
                </label>
                {selectedTopics.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTopics([])}
                    className="text-xs font-bold text-rose-500 hover:underline"
                  >
                    Temizle ({selectedTopics.length})
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-2 rounded-2xl bg-slate-50 border border-slate-200">
                {availableTopics.map((t) => {
                  const active = selectedTopics.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTopic(t.id)}
                      className={clsx(
                        'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                      )}
                    >
                      {SUBJECTS[t.subject].icon} {t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-extrabold text-slate-500 uppercase block mb-2">
                Soru Sayısı
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[5, 10, 15, 20].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuestionCount(n)}
                    className={clsx(
                      'py-2 rounded-xl text-sm font-extrabold border transition-colors',
                      questionCount === n
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {mode !== 'mistakes' && mode !== 'past_topic' && (
              <div>
                <label className="text-xs font-extrabold text-slate-500 uppercase block mb-2">
                  Soru Kaynağı
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    { id: 'both', label: 'Karma' },
                    { id: 'new', label: 'Yeni/Banka' },
                    { id: 'past', label: 'Çıkmış' },
                  ] as const).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSourceMix(s.id)}
                      className={clsx(
                        'py-2 rounded-xl text-xs font-extrabold border transition-colors',
                        sourceMix === s.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-extrabold text-slate-500 uppercase block mb-2">
                Çözüm Gösterimi
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setInstantFeedback(true)}
                  className={clsx(
                    'py-2 rounded-xl text-xs font-extrabold border transition-colors',
                    instantFeedback
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  )}
                >
                  Anında Öğren
                </button>
                <button
                  type="button"
                  onClick={() => setInstantFeedback(false)}
                  className={clsx(
                    'py-2 rounded-xl text-xs font-extrabold border transition-colors',
                    !instantFeedback
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  )}
                >
                  Sınav Sonunda
                </button>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold px-4 py-3 rounded-xl">
              ⚠️ {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={generating}
            onClick={() => startQuiz()}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold py-3.5 rounded-2xl text-base shadow-lg transition-all disabled:opacity-50"
          >
            {generating ? 'Quiz Hazırlanıyor…' : '🚀 Quizi Başlat'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
