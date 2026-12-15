'use client';

import clsx from 'clsx';
import { SUBJECTS } from '@/lib/curriculum';
import type { OptionKey, Question, SubjectId } from '@/lib/types';

interface Props {
  questions: Question[];
  subjects: SubjectId[];
  answers: Record<number, OptionKey>;
  flagged: Record<number, boolean>;
  currentPage: number;
  onGoTo: (questionId: number) => void;
  examFinished: boolean;
  practiceMode?: boolean;
}

export default function QuestionNavigator({
  questions,
  subjects,
  answers,
  flagged,
  currentPage,
  onGoTo,
  examFinished,
  practiceMode = false,
}: Props) {
  const answered = questions.filter((q) => Boolean(answers[q.question_id])).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;

  const subjectOrder: SubjectId[] =
    subjects.length > 0
      ? subjects
      : Array.from(new Set(questions.map((q) => q.subject)));

  return (
    <div className="flex flex-col gap-4">
      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="bg-blue-50 border border-blue-200 rounded-xl py-1.5">
          <p className="text-lg font-extrabold text-blue-600">{answered}</p>
          <p className="text-[10px] text-blue-500 font-bold">Cevaplı</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl py-1.5">
          <p className="text-lg font-extrabold text-slate-600">{questions.length - answered}</p>
          <p className="text-[10px] text-slate-400 font-bold">Boş</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl py-1.5">
          <p className="text-lg font-extrabold text-amber-600">{flaggedCount}</p>
          <p className="text-[10px] text-amber-600 font-bold">Bayraklı</p>
        </div>
      </div>

      {/* Subject-grouped grids */}
      <div className="space-y-4">
        {subjectOrder.map((sid) => {
          const sdef = SUBJECTS[sid];
          const subjQs = questions.filter((q) => q.subject === sid);
          if (subjQs.length === 0) return null;
          const subjAnswered = subjQs.filter((q) => answers[q.question_id]).length;

          return (
            <div key={sid} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-700 flex items-center gap-1">
                  <span>{sdef?.icon ?? '📝'}</span>
                  <span>{sdef?.shortName ?? sid}</span>
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  {subjAnswered}/{subjQs.length}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {subjQs.map((q) => {
                  const ans = answers[q.question_id];
                  const isAnswered = Boolean(ans);
                  const isOnPage = q.page === currentPage;
                  const isFlagged = Boolean(flagged[q.question_id]);
                  const showVerdict = examFinished || (practiceMode && isAnswered);
                  const isCorrect = showVerdict && ans === q.correct_option;
                  const isWrong = showVerdict && isAnswered && ans !== q.correct_option;

                  return (
                    <button
                      key={q.question_id}
                      onClick={() => onGoTo(q.question_id)}
                      title={`${sdef?.name ?? sid} Soru ${q.subjectQuestionNo} — Sayfa ${q.page}`}
                      className={clsx(
                        'relative aspect-square rounded-lg text-xs font-extrabold transition-all hover:scale-105 active:scale-95 border-2',
                        isOnPage && 'ring-2 ring-offset-1 ring-blue-400',
                        showVerdict
                          ? isCorrect
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : isWrong
                            ? 'bg-rose-500 text-white border-rose-600'
                            : 'bg-slate-200 text-slate-400 border-slate-300'
                          : isAnswered
                          ? 'bg-blue-600 text-white border-blue-700 shadow-sm'
                          : 'bg-white text-slate-500 border-slate-200 hover:border-blue-300'
                      )}
                    >
                      {q.subjectQuestionNo}
                      {isFlagged && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
        {!examFinished && !practiceMode ? (
          <>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-blue-600 inline-block" /> Cevaplı
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-white border border-slate-300 inline-block" /> Boş
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Bayraklı
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" /> Doğru
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block" /> Yanlış
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-200 inline-block" /> Boş
            </span>
          </>
        )}
      </div>
    </div>
  );
}
