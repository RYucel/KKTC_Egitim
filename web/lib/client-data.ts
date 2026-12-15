import { assetUrl } from './base-path';
import type {
  ExamData,
  ExamMeta,
  HotspotOption,
  OptionKey,
  QuizQuestion,
  SubjectId,
} from './types';

export interface CompactPastQuestion {
  e: string; // examId
  t: string; // examTitle
  f: string; // pdfFilename (relative to repo root)
  id: number; // global question_id
  s: SubjectId;
  n: number; // subjectQuestionNo
  p: number; // page
  c: OptionKey;
  k: string; // topic
  b: HotspotOption; // questionBox
}

export interface HotspotsIndexData {
  catalog: ExamMeta[];
  pastQuestions: CompactPastQuestion[];
}

interface RepoQuestionRow {
  id: string;
  topic: string;
  difficulty: number;
  passage?: string;
  q: string;
  options: string[];
  answer: OptionKey;
  explanation: string;
}

// Map fine-grained data/questions/*.json topic slugs to our 35 official KGS topics
const REPO_TOPIC_MAP: Record<string, string> = {
  // Türkçe
  'ana-fikir-konu': 'tr_paragraf',
  'hikaye-unsurlari': 'tr_paragraf',
  'metin-turleri': 'tr_paragraf',
  'okudugunu-anlama': 'tr_paragraf',
  'buyuk-harf-yazim': 'tr_yazim_noktalama',
  'noktalama': 'tr_yazim_noktalama',
  'deyim-atasozu': 'tr_deyim_atasozu',
  'es-zit-es-sesli': 'tr_sozcuk_anlam',
  'gercek-mecaz-terim': 'tr_sozcuk_anlam',
  // Matematik
  'dogal-sayilar': 'mat_dogal_sayilar',
  'toplama': 'mat_dort_islem',
  'cikarma': 'mat_dort_islem',
  'carpma': 'mat_dort_islem',
  'bolme': 'mat_dort_islem',
  'dort-islem-problemleri': 'mat_dort_islem',
  'zaman-olcme': 'mat_zaman',
  'nokta-dogru-isin': 'mat_geometri_temel',
  'aci': 'mat_aci_ucgen',
  'ucgen': 'mat_aci_ucgen',
  'simetri-oruntu': 'mat_simetri_oruntu',
  // Fen
  'besin-icerikleri': 'fen_vucudum',
  'bosaltim': 'fen_vucudum',
  'dengeli-beslenme': 'fen_vucudum',
  'disler-dis-sagligi': 'fen_vucudum',
  'sindirim': 'fen_vucudum',
  'kuvvet-nedir': 'fen_kuvvet_hareket',
  'kuvvet-olcme': 'fen_kuvvet_hareket',
  'surtunme-kuvveti': 'fen_kuvvet_hareket',
  'ayirt-edici-ozellikler': 'fen_madde',
  'hal-degisimi': 'fen_madde',
  'isi-ve-sicaklik': 'fen_madde',
  'isinin-etkileri': 'fen_madde',
  // Sosyal
  'kultur-koruma-bayramlar': 'sos_kulturel_miras',
  'kulturel-varliklar': 'sos_kulturel_miras',
  'tarihi-varliklar': 'sos_kulturel_miras',
  'cocuk-haklari': 'sos_hak_sorumluluk',
  'grup-rol-sorumluluk': 'sos_hak_sorumluluk',
  'vatandaslik': 'sos_hak_sorumluluk',
  'toplumsal-kurumlar-stk': 'sos_toplumsal_kurum',
  'harita-isaretleri-konum': 'sos_ulke_konum',
  'harita-plan-olcek': 'sos_ulke_konum',
  'kktc-konumu': 'sos_ulke_konum',
};

let indexCache: HotspotsIndexData | null = null;
const examCache = new Map<string, ExamData>();
const bankCache = new Map<SubjectId, QuizQuestion[]>();

export async function fetchHotspotsIndex(): Promise<HotspotsIndexData> {
  if (indexCache) return indexCache;
  const res = await fetch(assetUrl('/data/hotspots_index.json'));
  if (!res.ok) throw new Error('Sınav indeksi yüklenemedi.');
  const data = (await res.json()) as HotspotsIndexData;
  indexCache = data;
  return data;
}

export async function fetchExamData(examId: string): Promise<ExamData> {
  const cached = examCache.get(examId);
  if (cached) return cached;
  const res = await fetch(assetUrl(`/data/hotspots/${examId}.json`));
  if (!res.ok) throw new Error('Sınav verisi bulunamadı.');
  const data = (await res.json()) as ExamData;
  examCache.set(examId, data);
  return data;
}

export async function fetchRepoSubjectQuestions(subject: SubjectId): Promise<QuizQuestion[]> {
  if (subject === 'ingilizce') return [];
  const cached = bankCache.get(subject);
  if (cached) return cached;

  try {
    const res = await fetch(assetUrl(`/data/questions/${subject}.json`));
    if (!res.ok) return [];
    const raw = await res.json();
    const rows = (Array.isArray(raw) ? raw : raw.questions || []) as RepoQuestionRow[];
    const mapped: QuizQuestion[] = rows
      .filter((r) => Array.isArray(r.options) && r.options.length === 4)
      .map((r) => ({
        id: `repo:${r.id}`,
        source: 'bank',
        subject,
        topic: REPO_TOPIC_MAP[r.topic] || r.topic,
        difficulty: r.difficulty === 1 ? 'kolay' : r.difficulty === 3 ? 'zor' : 'orta',
        passage: r.passage,
        prompt: r.q,
        options: {
          A: r.options[0],
          B: r.options[1],
          C: r.options[2],
          D: r.options[3],
        },
        correct_option: r.answer,
        explanation: r.explanation,
      }));
    bankCache.set(subject, mapped);
    return mapped;
  } catch {
    return [];
  }
}

export interface BooksData {
  grade: number;
  source: string;
  note?: string;
  subjects: Array<{
    name: string;
    icon: string;
    books: Array<{ title: string; url: string }>;
  }>;
}

export interface AnalysisData {
  title: string;
  period: string;
  tldr?: string;
  intro?: string;
  charts: Array<{ src: string; title: string; caption: string }>;
  loadTable?: { caption: string; head: string[]; rows: string[][] };
  successTable?: { caption: string; head: string[]; rows: string[][] };
  studentTips?: string[];
  teacherTips?: string[];
  note?: string;
  links?: Array<{ label: string; url: string }>;
}

export async function fetchBooks(): Promise<BooksData | null> {
  try {
    const res = await fetch(assetUrl('/data/books.json'));
    if (!res.ok) return null;
    return (await res.json()) as BooksData;
  } catch {
    return null;
  }
}

export async function fetchAnalysis(): Promise<AnalysisData | null> {
  try {
    const res = await fetch(assetUrl('/data/analysis.json'));
    if (!res.ok) return null;
    return (await res.json()) as AnalysisData;
  } catch {
    return null;
  }
}
