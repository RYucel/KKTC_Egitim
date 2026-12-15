import { SUBJECT_LIST, TOPICS } from './curriculum';
import type {
  AnalyticsSummary,
  MasteryStatus,
  StudentProfile,
  SubjectAnalytics,
  SubjectId,
  TopicAnalytics,
} from './types';

function computeStatus(attempted: number, accuracy: number): MasteryStatus {
  if (attempted === 0) return 'unseen';
  if (accuracy < 50) return 'critical';
  if (accuracy < 70) return 'needs_work';
  if (accuracy < 85) return 'developing';
  return 'strong';
}

export function computeAnalytics(profile: StudentProfile): AnalyticsSummary {
  // Aggregate stats per topic & subject from all recorded attempts
  const topicStats: Record<
    string,
    { attempted: number; correct: number; wrong: number; empty: number }
  > = {};

  for (const t of TOPICS) {
    topicStats[t.id] = { attempted: 0, correct: 0, wrong: 0, empty: 0 };
  }

  let examsCompleted = 0;
  let quizzesCompleted = 0;
  let totalQuestionsAnswered = 0;
  let totalCorrect = 0;

  const examBestScores: Record<
    string,
    { bestScore: number; attempts: number; lastDate: string }
  > = {};

  for (const attempt of profile.attempts) {
    if (attempt.kind === 'past_exam') {
      examsCompleted += 1;
      if (attempt.examId) {
        const cur = examBestScores[attempt.examId];
        if (!cur) {
          examBestScores[attempt.examId] = {
            bestScore: attempt.scorePercent,
            attempts: 1,
            lastDate: attempt.completedAt,
          };
        } else {
          cur.attempts += 1;
          if (attempt.scorePercent > cur.bestScore) cur.bestScore = attempt.scorePercent;
          if (attempt.completedAt > cur.lastDate) cur.lastDate = attempt.completedAt;
        }
      }
    } else {
      quizzesCompleted += 1;
    }

    for (const r of attempt.results) {
      totalQuestionsAnswered += 1;
      if (r.isCorrect) totalCorrect += 1;

      if (!topicStats[r.topic]) {
        topicStats[r.topic] = { attempted: 0, correct: 0, wrong: 0, empty: 0 };
      }
      const st = topicStats[r.topic];
      st.attempted += 1;
      if (r.isCorrect) st.correct += 1;
      else if (r.selectedOption === null) st.empty += 1;
      else st.wrong += 1;
    }
  }

  // Active mistakes per topic & subject
  const mistakesByTopic: Record<string, number> = {};
  const mistakesBySubject: Record<string, number> = {};
  let activeMistakesCount = 0;
  let masteredMistakesCount = 0;

  for (const m of Object.values(profile.mistakes || {})) {
    if (m.mastered) {
      masteredMistakesCount += 1;
    } else {
      activeMistakesCount += 1;
      mistakesByTopic[m.topic] = (mistakesByTopic[m.topic] ?? 0) + 1;
      mistakesBySubject[m.subject] = (mistakesBySubject[m.subject] ?? 0) + 1;
    }
  }

  // Build TopicAnalytics
  const topics: TopicAnalytics[] = TOPICS.map((t) => {
    const st = topicStats[t.id] ?? { attempted: 0, correct: 0, wrong: 0, empty: 0 };
    const accuracy = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
    const status = computeStatus(st.attempted, accuracy);
    const activeMistakes = mistakesByTopic[t.id] ?? 0;

    // Priority score: highest for low-accuracy attempted topics with mistakes,
    // medium for unseen topics, lowest for mastered/strong topics
    let priorityScore = 0;
    if (st.attempted === 0) {
      priorityScore = 45;
    } else {
      const errorRate = 100 - accuracy;
      const confidenceBoost = Math.min(20, st.attempted * 3);
      priorityScore = Math.round(errorRate * 0.9 + activeMistakes * 8 + confidenceBoost * 0.4);
    }

    return {
      topicId: t.id,
      topicName: t.name,
      subject: t.subject,
      kgsScope: t.kgsScope,
      attempted: st.attempted,
      correct: st.correct,
      wrong: st.wrong,
      empty: st.empty,
      accuracy,
      status,
      priorityScore,
      activeMistakes,
    };
  });

  // Build SubjectAnalytics & Weighted Official KGP Estimate (out of 100)
  let weightedScoreSum = 0;
  let weightedCountSum = 0;

  const subjects: SubjectAnalytics[] = SUBJECT_LIST.map((s) => {
    const subjTopics = topics.filter((t) => t.subject === s.id);
    const attempted = subjTopics.reduce((acc, t) => acc + t.attempted, 0);
    const correct = subjTopics.reduce((acc, t) => acc + t.correct, 0);
    const wrong = subjTopics.reduce((acc, t) => acc + t.wrong, 0);
    const empty = subjTopics.reduce((acc, t) => acc + t.empty, 0);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    if (attempted > 0) {
      weightedScoreSum += (accuracy / 100) * s.officialCount;
      weightedCountSum += s.officialCount;
    }

    const weakestTopics = [...subjTopics]
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 3);

    return {
      subject: s.id as SubjectId,
      name: s.name,
      officialQuestionCount: s.officialCount,
      attempted,
      correct,
      wrong,
      empty,
      accuracy,
      status: computeStatus(attempted, accuracy),
      activeMistakes: mistakesBySubject[s.id] ?? 0,
      weakestTopics,
    };
  });

  const overallAccuracy =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrect / totalQuestionsAnswered) * 100)
      : 0;

  // Estimate KGP (out of 100) scaled to full 100 questions based on subjects practiced so far
  const estimatedKgpScore =
    weightedCountSum > 0
      ? Math.round((weightedScoreSum / weightedCountSum) * 100)
      : 0;

  // Top 6 recommended topics to study next (attempted weak topics first, then unseen)
  const recommendedTopics = [...topics]
    .sort((a, b) => {
      // Strongly prefer topics the student has actually struggled with
      const aWeak = a.attempted > 0 && a.accuracy < 80 ? 1 : 0;
      const bWeak = b.attempted > 0 && b.accuracy < 80 ? 1 : 0;
      if (aWeak !== bWeak) return bWeak - aWeak;
      return b.priorityScore - a.priorityScore;
    })
    .slice(0, 6);

  const recentAttempts = profile.attempts.slice(0, 20).map((a) => ({
    attemptId: a.attemptId,
    kind: a.kind,
    mode: a.mode,
    examId: a.examId,
    title: a.title,
    completedAt: a.completedAt,
    durationSeconds: a.durationSeconds,
    totalQuestions: a.totalQuestions,
    correctCount: a.correctCount,
    wrongCount: a.wrongCount,
    emptyCount: a.emptyCount,
    scorePercent: a.scorePercent,
  }));

  const xp = profile.xp ?? 0;
  const level = Math.floor(xp / 250) + 1;

  return {
    profile: {
      profileId: profile.profileId,
      name: profile.name,
      avatar: profile.avatar,
      targetCollege: profile.targetCollege,
      xp,
      level,
      streakDays: profile.streakDays ?? 0,
    },
    totals: {
      examsCompleted,
      quizzesCompleted,
      totalQuestionsAnswered,
      overallAccuracy,
      estimatedKgpScore,
      activeMistakesCount,
      masteredMistakesCount,
    },
    subjects,
    topics,
    recommendedTopics,
    recentAttempts,
    examBestScores,
  };
}
