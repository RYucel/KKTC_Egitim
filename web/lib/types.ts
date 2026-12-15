export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type SubjectId = 'turkce' | 'matematik' | 'ingilizce' | 'fen' | 'sosyal';

export type KgsType = 'KGS-1' | 'KGS-2';

export interface HotspotOption {
  top: string;
  left: string;
  width: string;
  height: string;
}

export interface Question {
  question_id: number;
  subject: SubjectId;
  subjectQuestionNo: number;
  page: number;
  correct_option: OptionKey;
  topic: string;
  questionBox?: HotspotOption;
  snippet?: string;
  options: Partial<Record<OptionKey, HotspotOption>>;
}

export interface ExamData {
  examId: string;
  title: string;
  year: number;
  kgsType: KgsType;
  session: 1 | 2;
  durationMinutes: number;
  pdfFilename: string;
  answerKeyFilename?: string;
  numPages?: number;
  subjects: SubjectId[];
  questions: Question[];
}

export interface ExamMeta {
  examId: string;
  title: string;
  year: number;
  kgsType: KgsType;
  session: 1 | 2;
  durationMinutes: number;
  filename: string;
  answerKeyFilename?: string;
  numPages?: number;
  subjects: SubjectId[];
  isMapped: boolean;
  questionCount: number;
  hotspotCoverage?: number;
}

export type QuizMode = 'weakness' | 'topic' | 'mixed' | 'mistakes' | 'past_topic';

export type Difficulty = 'kolay' | 'orta' | 'zor';

export interface QuizQuestion {
  id: string;
  source: 'generated' | 'bank' | 'past_exam';
  subject: SubjectId;
  topic: string;
  difficulty: Difficulty;
  passage?: string;
  prompt: string;
  options: Record<OptionKey, string>;
  correct_option: OptionKey;
  explanation: string;
  pastExamRef?: {
    examId: string;
    examTitle: string;
    pdfFilename: string;
    page: number;
    questionId: number;
    subjectQuestionNo: number;
    questionBox?: HotspotOption;
  };
}

export interface GeneratedQuiz {
  quizId: string;
  title: string;
  mode: QuizMode;
  targetSubjects: SubjectId[];
  targetTopics: string[];
  createdAt: string;
  questions: QuizQuestion[];
}

export interface QuestionResultEntry {
  questionKey: string;
  source: 'past_exam' | 'generated' | 'bank';
  subject: SubjectId;
  topic: string;
  selectedOption: OptionKey | null;
  correctOption: OptionKey;
  isCorrect: boolean;
  passage?: string;
  prompt?: string;
  options?: Record<OptionKey, string>;
  explanation?: string;
  pastExamRef?: QuizQuestion['pastExamRef'];
}

export interface AttemptRecord {
  attemptId: string;
  kind: 'past_exam' | 'quiz';
  mode?: QuizMode;
  examId?: string;
  title: string;
  completedAt: string;
  durationSeconds: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  emptyCount: number;
  scorePercent: number;
  results: QuestionResultEntry[];
}

export interface MistakeItem {
  questionKey: string;
  source: 'past_exam' | 'generated' | 'bank';
  subject: SubjectId;
  topic: string;
  correctOption: OptionKey;
  lastSelectedOption: OptionKey | null;
  wrongCount: number;
  consecutiveCorrect: number;
  mastered: boolean;
  lastSeenAt: string;
  passage?: string;
  prompt?: string;
  options?: Record<OptionKey, string>;
  explanation?: string;
  pastExamRef?: QuizQuestion['pastExamRef'];
}

export interface StudentProfile {
  profileId: string;
  name: string;
  avatar: string;
  grade: string;
  targetCollege: string;
  createdAt: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  attempts: AttemptRecord[];
  mistakes: Record<string, MistakeItem>;
}

export type MasteryStatus = 'unseen' | 'critical' | 'needs_work' | 'developing' | 'strong';

export interface TopicAnalytics {
  topicId: string;
  topicName: string;
  subject: SubjectId;
  kgsScope: 'KGS-1' | 'KGS-2' | 'Her İkisi';
  attempted: number;
  correct: number;
  wrong: number;
  empty: number;
  accuracy: number;
  status: MasteryStatus;
  priorityScore: number;
  activeMistakes: number;
}

export interface SubjectAnalytics {
  subject: SubjectId;
  name: string;
  officialQuestionCount: number;
  attempted: number;
  correct: number;
  wrong: number;
  empty: number;
  accuracy: number;
  status: MasteryStatus;
  activeMistakes: number;
  weakestTopics: TopicAnalytics[];
}

export interface AnalyticsSummary {
  profile: {
    profileId: string;
    name: string;
    avatar: string;
    targetCollege: string;
    xp: number;
    level: number;
    streakDays: number;
  };
  totals: {
    examsCompleted: number;
    quizzesCompleted: number;
    totalQuestionsAnswered: number;
    overallAccuracy: number;
    estimatedKgpScore: number;
    activeMistakesCount: number;
    masteredMistakesCount: number;
  };
  subjects: SubjectAnalytics[];
  topics: TopicAnalytics[];
  recommendedTopics: TopicAnalytics[];
  recentAttempts: Omit<AttemptRecord, 'results'>[];
  examBestScores: Record<string, { bestScore: number; attempts: number; lastDate: string }>;
}
