import { computeAnalytics } from './analytics';
import { SUBJECTS, getTopicName } from './curriculum';
import {
  fetchHotspotsIndex,
  fetchRepoSubjectQuestions,
  type CompactPastQuestion,
} from './client-data';
import { getStoredProfile } from './client-progress';
import { generateMathQuestions } from './math-generator';
import { getBankQuestions } from './question-bank';
import type { GeneratedQuiz, QuizMode, QuizQuestion, SubjectId } from './types';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface ClientQuizOptions {
  profileId?: string;
  mode: QuizMode;
  subjects?: SubjectId[];
  topics?: string[];
  count?: number;
  includePastExam?: boolean;
  includeNewQuestions?: boolean;
}

function compactToQuizQuestion(p: CompactPastQuestion): QuizQuestion {
  const subjName = SUBJECTS[p.s]?.name ?? p.s;
  return {
    id: `exam:${p.e}:${p.id}`,
    source: 'past_exam',
    subject: p.s,
    topic: p.k,
    difficulty: 'orta',
    prompt: `${p.t} · ${subjName} ${p.n}. Soru`,
    options: { A: 'A Şıkkı', B: 'B Şıkkı', C: 'C Şıkkı', D: 'D Şıkkı' },
    correct_option: p.c,
    explanation: `Bu soru ${p.t} gerçek KKTC MEB KGS kitapçığından alınmıştır (${subjName}, Soru ${p.n}). Resmi cevap anahtarına göre doğru yanıt ${p.c} seçeneğidir.`,
    pastExamRef: {
      examId: p.e,
      examTitle: p.t,
      pdfFilename: p.f,
      page: p.p,
      questionId: p.id,
      subjectQuestionNo: p.n,
      questionBox: p.b,
    },
  };
}

async function loadUnifiedBank(subjects?: SubjectId[], topics?: string[]): Promise<QuizQuestion[]> {
  const targetSubjs: SubjectId[] =
    subjects && subjects.length > 0
      ? subjects
      : ['turkce', 'matematik', 'ingilizce', 'fen', 'sosyal'];

  const repoArrays = await Promise.all(
    targetSubjs.map((s) => fetchRepoSubjectQuestions(s))
  );
  const combined = [
    ...repoArrays.flat(),
    ...getBankQuestions({ subjects: targetSubjs }),
  ];

  return combined.filter((q) => {
    if (subjects && subjects.length > 0 && !subjects.includes(q.subject)) return false;
    if (topics && topics.length > 0 && !topics.includes(q.topic)) return false;
    return true;
  });
}

export async function generateClientAdaptiveQuiz(
  input: ClientQuizOptions
): Promise<GeneratedQuiz> {
  const profile = getStoredProfile(input.profileId);
  const analytics = computeAnalytics(profile);
  const count = Math.max(3, Math.min(30, input.count ?? 10));
  const includePast = input.includePastExam !== false;
  const includeNew = input.includeNewQuestions !== false;

  const selected: QuizQuestion[] = [];
  const usedIds = new Set<string>();

  const pushUnique = (q: QuizQuestion) => {
    if (!usedIds.has(q.id) && selected.length < count) {
      usedIds.add(q.id);
      selected.push(q);
    }
  };

  let title = 'Akıllı KGS Quizi';
  let targetSubjects: SubjectId[] = input.subjects ?? [];
  let targetTopics: string[] = input.topics ?? [];

  const indexData = includePast || input.mode === 'past_topic' ? await fetchHotspotsIndex() : null;

  const queryPast = (filter: { subjects?: SubjectId[]; topics?: string[]; limit: number }) => {
    if (!indexData) return [];
    const pool = indexData.pastQuestions.filter((p) => {
      if (filter.subjects && filter.subjects.length > 0 && !filter.subjects.includes(p.s)) return false;
      if (filter.topics && filter.topics.length > 0 && !filter.topics.includes(p.k)) return false;
      if (usedIds.has(`exam:${p.e}:${p.id}`)) return false;
      return true;
    });
    return shuffle(pool).slice(0, filter.limit).map(compactToQuizQuestion);
  };

  // ── Mode 1: Mistake Notebook Replay ──────────────────────────────────────
  if (input.mode === 'mistakes') {
    title = 'Yanlış Defteri Tekrar Quizi';
    let mistakes = Object.values(profile.mistakes || {}).filter((m) => !m.mastered);
    if (targetSubjects.length > 0) {
      mistakes = mistakes.filter((m) => targetSubjects.includes(m.subject));
    }
    if (targetTopics.length > 0) {
      mistakes = mistakes.filter((m) => targetTopics.includes(m.topic));
    }
    mistakes.sort((a, b) => b.wrongCount - a.wrongCount || b.lastSeenAt.localeCompare(a.lastSeenAt));

    for (const m of mistakes.slice(0, count)) {
      if (m.source === 'past_exam' && m.pastExamRef) {
        pushUnique({
          id: m.questionKey,
          source: 'past_exam',
          subject: m.subject,
          topic: m.topic,
          difficulty: 'orta',
          prompt: `${m.pastExamRef.examTitle} · ${SUBJECTS[m.subject].name} ${m.pastExamRef.subjectQuestionNo}. Soru`,
          options: { A: 'A Şıkkı', B: 'B Şıkkı', C: 'C Şıkkı', D: 'D Şıkkı' },
          correct_option: m.correctOption,
          explanation:
            m.explanation ||
            `Daha önce ${m.wrongCount} kez hata yaptığın çıkmış soru. Resmi doğru cevap: ${m.correctOption}.`,
          pastExamRef: m.pastExamRef,
        });
      } else if (m.prompt && m.options) {
        pushUnique({
          id: m.questionKey,
          source: m.source,
          subject: m.subject,
          topic: m.topic,
          difficulty: 'orta',
          passage: m.passage,
          prompt: m.prompt,
          options: m.options,
          correct_option: m.correctOption,
          explanation: m.explanation || `Doğru yanıt: ${m.correctOption}.`,
        });
      }
    }
    targetSubjects = Array.from(new Set(selected.map((q) => q.subject)));
    targetTopics = Array.from(new Set(selected.map((q) => q.topic)));
  }

  // ── Mode 2: Weakness-Focused Adaptive Quiz ───────────────────────────────
  else if (input.mode === 'weakness') {
    const weakTopics = analytics.recommendedTopics.slice(0, 5);
    targetTopics = weakTopics.map((t) => t.topicId);
    targetSubjects = Array.from(new Set(weakTopics.map((t) => t.subject)));
    title =
      weakTopics.length > 0 && weakTopics[0].attempted > 0
        ? `Eksik Konu Telafi Quizi (${getTopicName(weakTopics[0].topicId)})`
        : 'Kişiselleştirilmiş KGS Hazırlık Quizi';

    const pastTarget = includePast ? (includeNew ? Math.ceil(count * 0.4) : count) : 0;
    const newTarget = count - pastTarget;

    if (includeNew && newTarget > 0) {
      const bankPool = shuffle(await loadUnifiedBank(targetSubjects, targetTopics));
      const mathTopics = targetTopics.filter((t) => t.startsWith('mat_'));
      const genMathCount = mathTopics.length > 0 ? Math.min(3, Math.ceil(newTarget * 0.3)) : 0;

      if (genMathCount > 0) {
        generateMathQuestions(mathTopics, genMathCount).forEach(pushUnique);
      }
      bankPool.slice(0, Math.max(0, newTarget - selected.length)).forEach(pushUnique);
    }

    if (includePast && pastTarget > 0) {
      queryPast({ topics: targetTopics, limit: count - selected.length }).forEach(pushUnique);
    }
  }

  // ── Mode 3: Past Exam Questions by Topic ─────────────────────────────────
  else if (input.mode === 'past_topic') {
    const label =
      targetTopics.length === 1
        ? getTopicName(targetTopics[0])
        : targetSubjects.length === 1
        ? SUBJECTS[targetSubjects[0]].name
        : 'Çıkmış Sorular';
    title = `Çıkmış KGS Soruları · ${label}`;

    queryPast({
      subjects: targetSubjects.length > 0 ? targetSubjects : undefined,
      topics: targetTopics.length > 0 ? targetTopics : undefined,
      limit: count,
    }).forEach(pushUnique);
  }

  // ── Mode 4: Topic / Subject Focused Quiz ─────────────────────────────────
  else if (input.mode === 'topic') {
    const label =
      targetTopics.length === 1
        ? getTopicName(targetTopics[0])
        : targetSubjects.length === 1
        ? SUBJECTS[targetSubjects[0]].name
        : 'Özel Konu';
    title = `${label} Quizi`;

    const wantPast = includePast ? (includeNew ? Math.floor(count * 0.35) : count) : 0;
    const wantNew = count - wantPast;

    if (includeNew && wantNew > 0) {
      const bankPool = shuffle(
        await loadUnifiedBank(
          targetSubjects.length > 0 ? targetSubjects : undefined,
          targetTopics.length > 0 ? targetTopics : undefined
        )
      );

      const wantsMath =
        targetTopics.some((t) => t.startsWith('mat_')) ||
        (targetTopics.length === 0 && (targetSubjects.length === 0 || targetSubjects.includes('matematik')));

      if (wantsMath) {
        const mathTopics = targetTopics.filter((t) => t.startsWith('mat_'));
        const genCount = Math.min(wantNew, Math.max(2, Math.ceil(wantNew * 0.4)));
        generateMathQuestions(mathTopics, genCount).forEach(pushUnique);
      }

      bankPool.slice(0, Math.max(0, wantNew - selected.length)).forEach(pushUnique);
    }

    if (includePast) {
      queryPast({
        subjects: targetSubjects.length > 0 ? targetSubjects : undefined,
        topics: targetTopics.length > 0 ? targetTopics : undefined,
        limit: count - selected.length,
      }).forEach(pushUnique);
    }
  }

  // ── Mode 5: Mixed Official-Weight KGS Mini Mock ──────────────────────────
  else {
    title = `Karma KGS Mini Deneme (${count} Soru)`;
    targetSubjects = ['turkce', 'matematik', 'ingilizce', 'fen', 'sosyal'];

    const quotas: Record<SubjectId, number> = {
      turkce: Math.max(1, Math.round(count * 0.27)),
      matematik: Math.max(1, Math.round(count * 0.27)),
      ingilizce: Math.max(1, Math.round(count * 0.22)),
      fen: Math.max(1, Math.round(count * 0.14)),
      sosyal: Math.max(1, Math.round(count * 0.10)),
    };

    for (const subj of targetSubjects) {
      const qCount = quotas[subj];
      const pastShare = includePast ? (includeNew ? Math.floor(qCount / 2) : qCount) : 0;
      const newShare = qCount - pastShare;

      if (includeNew && newShare > 0) {
        if (subj === 'matematik') {
          const genCount = Math.ceil(newShare / 2);
          generateMathQuestions([], genCount).forEach(pushUnique);
          const matBank = shuffle(await loadUnifiedBank(['matematik']));
          matBank.slice(0, newShare - genCount).forEach(pushUnique);
        } else {
          const sBank = shuffle(await loadUnifiedBank([subj]));
          sBank.slice(0, newShare).forEach(pushUnique);
        }
      }
      if (includePast && pastShare > 0) {
        queryPast({ subjects: [subj], limit: pastShare }).forEach(pushUnique);
      }
    }
  }

  // Fill any shortfall (except mistakes mode)
  if (input.mode !== 'mistakes' && selected.length < count) {
    if (includePast) {
      queryPast({
        subjects: targetSubjects.length > 0 ? targetSubjects : undefined,
        limit: count - selected.length,
      }).forEach(pushUnique);
    }
    if (selected.length < count && includeNew) {
      generateMathQuestions([], count - selected.length).forEach(pushUnique);
    }
  }

  return {
    quizId: `quiz_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title,
    mode: input.mode,
    targetSubjects: Array.from(new Set(selected.map((q) => q.subject))),
    targetTopics: Array.from(new Set(selected.map((q) => q.topic))),
    createdAt: new Date().toISOString(),
    questions: selected.slice(0, count),
  };
}
