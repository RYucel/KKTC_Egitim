'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import clsx from 'clsx';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import QuestionNavigator from './QuestionNavigator';
import ResultModal from './ResultModal';
import { useProfile } from '@/components/providers/ProfileProvider';
import { PDF_WORKER_URL, assetUrl } from '@/lib/base-path';
import { fetchExamData } from '@/lib/client-data';
import { SUBJECTS } from '@/lib/curriculum';
import type {
  AttemptRecord,
  ExamData,
  HotspotOption,
  OptionKey,
  QuestionResultEntry,
  SubjectId,
} from '@/lib/types';

pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

interface Props {
  examId: string;
}

export default function ExamViewer({ examId }: Props) {
  const searchParams = useSearchParams();
  const { saveAttempt } = useProfile();

  const [examData, setExamData] = useState<ExamData | null>(null);
  const [loadError, setLoadError] = useState('');

  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfWidth, setPdfWidth] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);

  const [answers, setAnswers] = useState<Record<number, OptionKey>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [practiceMode, setPracticeMode] = useState<boolean>(
    searchParams.get('practice') === '1'
  );
  const [examFinished, setExamFinished] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const [remainingSec, setRemainingSec] = useState(90 * 60);
  const [timerPaused, setTimerPaused] = useState(false);
  const elapsedSecRef = useRef(0);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [justSelected, setJustSelected] = useState<string | null>(null);
  const pdfWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchExamData(examId)
      .then((data) => {
        setExamData(data);
        setRemainingSec((data.durationMinutes || 90) * 60);
        const paramPage = Number(searchParams.get('page'));
        if (paramPage >= 1) setCurrentPage(paramPage);
        else if (data.questions.length > 0) setCurrentPage(data.questions[0].page);
      })
      .catch((err) => setLoadError(err.message));
  }, [examId, searchParams]);

  useEffect(() => {
    if (!examData || examFinished || timerPaused) return;
    const id = setInterval(() => {
      elapsedSecRef.current += 1;
      setRemainingSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [examData, examFinished, timerPaused]);

  useEffect(() => {
    if (!pdfWrapRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) setPdfWidth(entry.contentRect.width);
    });
    ro.observe(pdfWrapRef.current);
    return () => ro.disconnect();
  }, [examData]);

  const handleAnswer = useCallback(
    (questionId: number, option: OptionKey) => {
      if (examFinished) return;
      const key = `${questionId}-${option}`;
      setJustSelected(key);
      setTimeout(() => setJustSelected(null), 350);
      setAnswers((prev) => {
        if (prev[questionId] === option) {
          const n = { ...prev };
          delete n[questionId];
          return n;
        }
        return { ...prev, [questionId]: option };
      });
    },
    [examFinished]
  );

  const toggleFlag = useCallback((questionId: number) => {
    setFlagged((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const goToQuestion = useCallback(
    (questionId: number) => {
      const q = examData?.questions.find((x) => x.question_id === questionId);
      if (q) setCurrentPage(q.page);
    },
    [examData]
  );

  const jumpToSubject = useCallback(
    (sid: SubjectId) => {
      const first = examData?.questions.find((q) => q.subject === sid);
      if (first) setCurrentPage(first.page);
    },
    [examData]
  );

  const finishExam = useCallback(() => {
    if (!examData || examFinished) return;
    setExamFinished(true);
    setShowResult(true);

    const results: QuestionResultEntry[] = examData.questions.map((q) => {
      const sel = answers[q.question_id] ?? null;
      return {
        questionKey: `exam:${examData.examId}:${q.question_id}`,
        source: 'past_exam',
        subject: q.subject,
        topic: q.topic,
        selectedOption: sel,
        correctOption: q.correct_option,
        isCorrect: sel === q.correct_option,
        pastExamRef: {
          examId: examData.examId,
          examTitle: examData.title,
          pdfFilename: examData.pdfFilename,
          page: q.page,
          questionId: q.question_id,
          subjectQuestionNo: q.subjectQuestionNo,
          questionBox: q.questionBox,
        },
      };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const emptyCount = results.filter((r) => r.selectedOption === null).length;
    const wrongCount = results.length - correctCount - emptyCount;
    const scorePercent =
      results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

    const attempt: AttemptRecord = {
      attemptId: `att_${examData.examId}_${Date.now().toString(36)}`,
      kind: 'past_exam',
      examId: examData.examId,
      title: examData.title,
      completedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, elapsedSecRef.current),
      totalQuestions: results.length,
      correctCount,
      wrongCount,
      emptyCount,
      scorePercent,
      results,
    };

    saveAttempt(attempt);
  }, [examData, examFinished, answers, saveAttempt]);

  const currentPageQuestions = useMemo(
    () => (examData ? examData.questions.filter((q) => q.page === currentPage) : []),
    [examData, currentPage]
  );

  const fallbackQuestionsOnPage = useMemo(
    () => currentPageQuestions.filter((q) => Object.keys(q.options || {}).length < 4),
    [currentPageQuestions]
  );

  const activeSubjectOnPage = currentPageQuestions[0]?.subject ?? null;

  const fmtTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-slate-500 bg-slate-50">
        <div className="text-6xl">😕</div>
        <p className="text-lg font-extrabold">{loadError}</p>
        <Link href="/exams" className="text-blue-600 hover:underline font-bold">
          ← Eski Sınavlar Arşivine Dön
        </Link>
      </div>
    );
  }

  if (!examData) {
    return (
      <div className="min-h-screen flex items-center justify-center text-blue-500 bg-slate-50 gap-3">
        <div className="animate-spin text-4xl">⟳</div>
        <span className="font-bold">Sınav kitapçığı hazırlanıyor…</span>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const totalCount = examData.questions.length;
  const subjects: SubjectId[] =
    examData.subjects?.length > 0
      ? examData.subjects
      : Array.from(new Set(examData.questions.map((q) => q.subject)));

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-nunito overflow-hidden">
      <header className="bg-gradient-to-r from-blue-700 to-indigo-600 text-white px-3 md:px-4 py-2.5 flex items-center gap-2.5 shadow-md flex-shrink-0 z-20">
        <Link
          href="/exams"
          className="text-blue-200 hover:text-white text-xs md:text-sm font-bold transition-colors flex-shrink-0"
        >
          ← Sınavlar
        </Link>

        <h1 className="font-extrabold text-sm md:text-base truncate flex-1">{examData.title}</h1>

        {!examFinished && (
          <button
            onClick={() => setPracticeMode((v) => !v)}
            className={clsx(
              'hidden sm:inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1.5 rounded-xl border transition-colors',
              practiceMode
                ? 'bg-emerald-500 border-emerald-400 text-white'
                : 'bg-white/15 border-white/25 text-blue-100 hover:bg-white/25'
            )}
            title="Alıştırma modunda şıkkı seçtiğin anda doğru/yanlış görünür"
          >
            {practiceMode ? '✓ Alıştırma Modu' : '📝 Sınav Modu'}
          </button>
        )}

        <button
          onClick={() => setTimerPaused((p) => !p)}
          className={clsx(
            'text-xs font-extrabold px-2.5 py-1.5 rounded-xl font-mono flex items-center gap-1 flex-shrink-0 transition-colors',
            remainingSec < 600
              ? 'bg-rose-500 text-white animate-pulse'
              : 'bg-white/20 text-white hover:bg-white/30'
          )}
          title={timerPaused ? 'Sayacı devam ettir' : 'Sayacı duraklat'}
        >
          <span>{timerPaused ? '▶' : '⏱'}</span>
          <span>{fmtTimer(remainingSec)}</span>
        </button>

        <span className="hidden sm:inline text-xs font-extrabold bg-white/20 px-2.5 py-1.5 rounded-xl flex-shrink-0">
          {answeredCount}/{totalCount}
        </span>

        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="lg:hidden text-white/90 hover:text-white text-lg px-2 py-1 bg-white/15 rounded-lg flex-shrink-0"
          title="Soru Navigasyonu"
        >
          ☰
        </button>

        {!examFinished ? (
          <button
            onClick={finishExam}
            className="flex-shrink-0 bg-white text-blue-700 font-extrabold px-3.5 py-1.5 rounded-xl text-xs md:text-sm hover:bg-blue-50 transition-colors shadow"
          >
            Sınavı Bitir ✓
          </button>
        ) : (
          <button
            onClick={() => setShowResult(true)}
            className="flex-shrink-0 bg-emerald-500 text-white font-extrabold px-3.5 py-1.5 rounded-xl text-xs md:text-sm hover:bg-emerald-600 transition-colors shadow"
          >
            Sonuçlar 🏆
          </button>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <aside
          className={clsx(
            'flex-shrink-0 bg-white border-r border-slate-200 shadow-lg overflow-y-auto transition-all duration-300 z-20',
            sidebarOpen
              ? 'fixed inset-y-14 left-0 w-72 p-4 lg:static'
              : 'w-0 p-0 overflow-hidden lg:w-72 lg:p-4 lg:overflow-y-auto'
          )}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-slate-700 text-sm flex items-center gap-1.5">
              <span>📋</span> Soru Navigasyonu
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-slate-700 font-bold text-lg"
            >
              ×
            </button>
          </div>

          <QuestionNavigator
            questions={examData.questions}
            subjects={subjects}
            answers={answers}
            flagged={flagged}
            currentPage={currentPage}
            onGoTo={(qid) => {
              goToQuestion(qid);
              setSidebarOpen(false);
            }}
            examFinished={examFinished}
            practiceMode={practiceMode}
          />

          {!examFinished && (
            <button
              onClick={finishExam}
              className="mt-5 w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 rounded-xl text-sm transition-colors shadow"
            >
              Sınavı Bitir ✓
            </button>
          )}
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border-b border-slate-200 shadow-sm flex-shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {subjects.map((sid) => {
                const def = SUBJECTS[sid];
                const isActive = activeSubjectOnPage === sid;
                return (
                  <button
                    key={sid}
                    onClick={() => jumpToSubject(sid)}
                    className={clsx(
                      'px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors',
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                    )}
                  >
                    {def.icon} {def.shortName}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-blue-100 text-slate-700 font-extrabold rounded-lg text-xs disabled:opacity-40 transition-colors"
              >
                ◀ Önceki
              </button>
              <span className="text-xs font-extrabold text-slate-600">
                Sayfa <span className="text-blue-600">{currentPage}</span> / {numPages || '—'}
              </span>
              <button
                disabled={!numPages || currentPage >= numPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-blue-100 text-slate-700 font-extrabold rounded-lg text-xs disabled:opacity-40 transition-colors"
              >
                Sonraki ▶
              </button>
            </div>

            <div className="hidden md:flex items-center gap-1.5">
              <button
                onClick={() => setZoomScale((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
                className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-extrabold text-slate-700"
                title="Uzaklaştır"
              >
                −
              </button>
              <span className="text-xs font-bold text-slate-500 w-10 text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                onClick={() => setZoomScale((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
                className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-extrabold text-slate-700"
                title="Yakınlaştır"
              >
                +
              </button>
            </div>
          </div>

          {currentPageQuestions.length > 0 && (
            <div className="bg-sky-50/90 border-b border-sky-200 px-3 py-1.5 flex flex-wrap items-center gap-2 text-xs flex-shrink-0">
              <span className="font-extrabold text-sky-800">Bu sayfadaki sorular:</span>
              {currentPageQuestions.map((q) => {
                const ans = answers[q.question_id];
                const isFlagged = Boolean(flagged[q.question_id]);
                const needsManualOpt = fallbackQuestionsOnPage.some(
                  (f) => f.question_id === q.question_id
                );
                return (
                  <div
                    key={q.question_id}
                    className="inline-flex items-center gap-1 bg-white border border-sky-200 rounded-lg px-2 py-0.5 shadow-sm"
                  >
                    <span className="font-extrabold text-slate-700">S.{q.subjectQuestionNo}</span>
                    {needsManualOpt ? (
                      <div className="flex gap-0.5 ml-1">
                        {OPTION_KEYS.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleAnswer(q.question_id, opt)}
                            className={clsx(
                              'w-5 h-5 rounded text-[10px] font-extrabold transition-colors',
                              ans === opt
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 hover:bg-blue-100 text-slate-600'
                            )}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : ans ? (
                      <span className="text-[11px] font-extrabold text-blue-600">{ans}</span>
                    ) : (
                      <span className="text-[10px] text-slate-400">—</span>
                    )}
                    <button
                      onClick={() => toggleFlag(q.question_id)}
                      className={clsx(
                        'ml-0.5 text-xs transition-transform hover:scale-110',
                        isFlagged ? 'opacity-100' : 'opacity-30 hover:opacity-75'
                      )}
                      title="Sonra bakmak için işaretle"
                    >
                      🚩
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex-1 overflow-auto">
            <div className="p-3 md:p-5 min-h-full">
              <div
                ref={pdfWrapRef}
                className="relative mx-auto bg-white shadow-xl rounded-sm overflow-hidden transition-all"
                style={{ maxWidth: `${Math.round(896 * zoomScale)}px` }}
              >
                <Document
                  file={assetUrl(examData.pdfFilename)}
                  onLoadSuccess={({ numPages: n }) => setNumPages(n)}
                  loading={
                    <div className="h-96 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3 text-blue-500">
                        <div className="animate-spin text-4xl">⟳</div>
                        <p className="font-bold">PDF kitapçığı yükleniyor…</p>
                      </div>
                    </div>
                  }
                  error={
                    <div className="h-96 flex items-center justify-center text-rose-500">
                      <p className="font-bold">PDF yüklenemedi.</p>
                    </div>
                  }
                >
                  <div className="relative select-none">
                    <Page
                      pageNumber={currentPage}
                      width={pdfWidth || undefined}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                    />

                    {currentPageQuestions.map((q) => {
                      const qAns = answers[q.question_id];
                      const showVerdict = examFinished || (practiceMode && Boolean(qAns));

                      return (Object.entries(q.options || {}) as [OptionKey, HotspotOption][]).map(
                        ([opt, coords]) => {
                          const isSelected = qAns === opt;
                          const key = `${q.question_id}-${opt}`;
                          const isJust = justSelected === key;

                          let stateStyle = '';
                          if (showVerdict) {
                            if (opt === q.correct_option) {
                              stateStyle = 'bg-emerald-400/35 border-emerald-500 border-2';
                            } else if (isSelected) {
                              stateStyle = 'bg-rose-400/35 border-rose-500 border-2';
                            } else {
                              stateStyle = 'border border-transparent';
                            }
                          } else {
                            stateStyle = isSelected
                              ? 'bg-blue-500/25 border-2 border-blue-600 shadow-sm'
                              : 'bg-transparent border border-transparent hover:bg-blue-200/30 hover:border-blue-400 hover:border-2';
                          }

                          return (
                            <button
                              key={key}
                              className={clsx(
                                'absolute rounded-md transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-400',
                                stateStyle,
                                isJust && 'hotspot-selected',
                                examFinished && 'cursor-default'
                              )}
                              style={coords}
                              onClick={() => handleAnswer(q.question_id, opt)}
                              aria-label={`Soru ${q.subjectQuestionNo} - Şık ${opt}`}
                              title={`${SUBJECTS[q.subject]?.shortName ?? ''} Soru ${q.subjectQuestionNo} — ${opt}`}
                            >
                              {(isSelected || (showVerdict && opt === q.correct_option)) && (
                                <span
                                  className={clsx(
                                    'absolute -top-2.5 -left-2 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shadow leading-none',
                                    showVerdict
                                      ? opt === q.correct_option
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-rose-600 text-white'
                                      : 'bg-blue-600 text-white'
                                  )}
                                >
                                  {opt}
                                  {showVerdict && opt === q.correct_option ? ' ✓' : ''}
                                </span>
                              )}
                            </button>
                          );
                        }
                      );
                    })}
                  </div>
                </Document>
              </div>
            </div>
          </div>

          <div className="lg:hidden bg-white border-t border-slate-200 px-3 py-2.5 shadow-lg flex-shrink-0">
            <div className="flex overflow-x-auto gap-1.5 pb-0.5">
              {examData.questions.map((q) => {
                const ans = answers[q.question_id];
                const isAnswered = Boolean(ans);
                const isOnPage = q.page === currentPage;
                const showVerdict = examFinished || (practiceMode && isAnswered);
                const isCorrect = showVerdict && ans === q.correct_option;
                const isWrong = showVerdict && isAnswered && ans !== q.correct_option;

                return (
                  <button
                    key={q.question_id}
                    onClick={() => goToQuestion(q.question_id)}
                    className={clsx(
                      'flex-shrink-0 w-9 h-9 rounded-lg text-xs font-extrabold border-2 transition-all',
                      isOnPage && 'ring-2 ring-blue-400 ring-offset-1',
                      showVerdict
                        ? isCorrect
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : isWrong
                          ? 'bg-rose-500 text-white border-rose-600'
                          : 'bg-slate-200 text-slate-400 border-slate-300'
                        : isAnswered
                        ? 'bg-blue-600 text-white border-blue-700'
                        : 'bg-white text-slate-400 border-slate-200'
                    )}
                  >
                    {q.subjectQuestionNo}
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {showResult && (
        <ResultModal
          examTitle={examData.title}
          questions={examData.questions}
          subjects={subjects}
          answers={answers}
          elapsedSeconds={elapsedSecRef.current}
          saved={true}
          onReview={() => setShowResult(false)}
        />
      )}
    </div>
  );
}
