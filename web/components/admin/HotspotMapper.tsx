'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import clsx from 'clsx';
import Link from 'next/link';
import { PDF_WORKER_URL, assetUrl } from '@/lib/base-path';
import { fetchExamData, fetchHotspotsIndex } from '@/lib/client-data';
import { SUBJECT_LIST, getTopicsForSubject } from '@/lib/curriculum';
import type {
  ExamData,
  ExamMeta,
  HotspotOption,
  OptionKey,
  Question,
  SubjectId,
} from '@/lib/types';

pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

const OPTION_COLORS: Record<OptionKey, string> = {
  A: 'bg-blue-400/30 border-blue-500',
  B: 'bg-emerald-400/30 border-emerald-500',
  C: 'bg-amber-400/30 border-amber-500',
  D: 'bg-rose-400/30 border-rose-500',
};
const OPTION_LABEL_COLORS: Record<OptionKey, string> = {
  A: 'text-blue-700 bg-blue-100',
  B: 'text-emerald-700 bg-emerald-100',
  C: 'text-amber-700 bg-amber-100',
  D: 'text-rose-700 bg-rose-100',
};

export default function HotspotMapper() {
  const [exams, setExams] = useState<ExamMeta[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamMeta | null>(null);
  const [examRecord, setExamRecord] = useState<ExamData | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfWidth, setPdfWidth] = useState(0);

  const [qNum, setQNum] = useState(1);
  const [qSubjNo, setQSubjNo] = useState(1);
  const [qSubject, setQSubject] = useState<SubjectId>('turkce');
  const [qTopic, setQTopic] = useState('tr_paragraf');
  const [qCorrect, setQCorrect] = useState<OptionKey>('A');
  const [qOptions, setQOptions] = useState<Partial<Record<OptionKey, HotspotOption>>>({});
  const [editingPage, setEditingPage] = useState<number>(1);

  const [activeOption, setActiveOption] = useState<OptionKey | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [showJson, setShowJson] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const pdfWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchHotspotsIndex()
      .then((idx) => setExams(idx.catalog || []))
      .catch(() => setStatusMsg('Sınavlar yüklenemedi.'));
  }, []);

  useEffect(() => {
    if (!pdfWrapRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) setPdfWidth(entry.contentRect.width);
    });
    ro.observe(pdfWrapRef.current);
    return () => ro.disconnect();
  }, [selectedExam]);

  const handleSelectExam = async (examId: string) => {
    const meta = exams.find((e) => e.examId === examId) || null;
    setSelectedExam(meta);
    setNumPages(0);
    setQOptions({});
    setActiveOption(null);

    if (!meta) {
      setExamRecord(null);
      setQuestions([]);
      return;
    }

    try {
      const data = await fetchExamData(meta.examId);
      setExamRecord(data);
      setQuestions(data.questions || []);
      const firstPage = data.questions?.[0]?.page || 1;
      setCurrentPage(firstPage);
      setEditingPage(firstPage);
      setQNum((data.questions?.length ?? 0) + 1);
      setStatusMsg(`✅ ${data.questions?.length ?? 0} mevcut soru yüklendi.`);
      setTimeout(() => setStatusMsg(''), 2500);
    } catch {
      setQuestions([]);
    }
  };

  useEffect(() => {
    setActiveOption(null);
    setIsDrawing(false);
    setDragStart(null);
    setDragCurrent(null);
    if (currentPage !== editingPage) {
      setQOptions({});
      setEditingPage(currentPage);
    }
  }, [currentPage, editingPage]);

  const getRelative = (e: React.MouseEvent) => {
    const rect = containerRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(e.clientX - rect.left, rect.width)),
      y: Math.max(0, Math.min(e.clientY - rect.top, rect.height)),
    };
  };

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!activeOption || !containerRef.current) return;
      e.preventDefault();
      const pos = getRelative(e);
      setDragStart(pos);
      setDragCurrent(pos);
      setIsDrawing(true);
    },
    [activeOption]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawing || !containerRef.current) return;
      setDragCurrent(getRelative(e));
    },
    [isDrawing]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawing || !dragStart || !containerRef.current || !activeOption) return;
      e.preventDefault();
      setIsDrawing(false);

      const end = getRelative(e);
      const rect = containerRef.current.getBoundingClientRect();

      const x1 = Math.min(dragStart.x, end.x);
      const y1 = Math.min(dragStart.y, end.y);
      const w = Math.abs(end.x - dragStart.x);
      const h = Math.abs(end.y - dragStart.y);

      if (w < 5 || h < 5) {
        setDragStart(null);
        setDragCurrent(null);
        return;
      }

      const hotspot: HotspotOption = {
        top: `${((y1 / rect.height) * 100).toFixed(2)}%`,
        left: `${((x1 / rect.width) * 100).toFixed(2)}%`,
        width: `${((w / rect.width) * 100).toFixed(2)}%`,
        height: `${((h / rect.height) * 100).toFixed(2)}%`,
      };

      setQOptions((prev) => ({ ...prev, [activeOption]: hotspot }));
      setEditingPage(currentPage);
      setActiveOption(null);
      setDragStart(null);
      setDragCurrent(null);
    },
    [isDrawing, dragStart, activeOption, currentPage]
  );

  const addQuestion = () => {
    if (Object.keys(qOptions).length === 0) {
      setStatusMsg('⚠️ En az bir şık çizin.');
      return;
    }
    const existing = questions.find((x) => x.question_id === qNum);
    const q: Question = {
      question_id: qNum,
      subject: qSubject,
      subjectQuestionNo: qSubjNo,
      page: currentPage,
      correct_option: qCorrect,
      topic: qTopic,
      questionBox: existing?.questionBox,
      options: qOptions,
    };
    setQuestions((prev) => {
      const idx = prev.findIndex((x) => x.question_id === qNum);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = q;
        return updated;
      }
      return [...prev, q].sort((a, b) => a.question_id - b.question_id);
    });
    setQOptions({});
    setQNum((n) => n + 1);
    setQSubjNo((n) => n + 1);
    setStatusMsg(`✅ Soru ${qNum} güncellendi.`);
    setTimeout(() => setStatusMsg(''), 2000);
  };

  const deleteQuestion = (id: number) =>
    setQuestions((prev) => prev.filter((q) => q.question_id !== id));

  const loadQuestion = (q: Question) => {
    setEditingPage(q.page);
    setCurrentPage(q.page);
    setQNum(q.question_id);
    setQSubjNo(q.subjectQuestionNo || q.question_id);
    setQSubject(q.subject || 'turkce');
    setQTopic(q.topic || getTopicsForSubject(q.subject || 'turkce')[0]?.id || 'tr_paragraf');
    setQCorrect(q.correct_option);
    setQOptions(q.options || {});
  };

  const buildPayload = (): ExamData | null => {
    if (!selectedExam) return null;
    return {
      examId: selectedExam.examId,
      title: selectedExam.title,
      year: examRecord?.year ?? selectedExam.year,
      kgsType: examRecord?.kgsType ?? selectedExam.kgsType,
      session: examRecord?.session ?? selectedExam.session,
      durationMinutes: examRecord?.durationMinutes ?? selectedExam.durationMinutes ?? 90,
      pdfFilename: selectedExam.filename,
      answerKeyFilename: examRecord?.answerKeyFilename ?? selectedExam.answerKeyFilename,
      numPages: numPages || examRecord?.numPages,
      subjects: examRecord?.subjects ?? selectedExam.subjects,
      questions,
    };
  };

  const downloadJson = () => {
    const payload = buildPayload();
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payload.examId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('💾 JSON indirildi! Repo data/hotspots/ klasörüne koyabilirsiniz.');
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const previewStyle =
    isDrawing && dragStart && dragCurrent
      ? {
          left: Math.min(dragStart.x, dragCurrent.x),
          top: Math.min(dragStart.y, dragCurrent.y),
          width: Math.abs(dragCurrent.x - dragStart.x),
          height: Math.abs(dragCurrent.y - dragStart.y),
        }
      : null;

  const pageHotspots = questions.filter((q) => q.page === currentPage);
  const subjectTopics = getTopicsForSubject(qSubject);

  return (
    <div className="flex flex-col h-screen bg-slate-100 font-nunito">
      <header className="bg-blue-700 text-white px-4 py-3 flex items-center gap-4 shadow-md flex-shrink-0">
        <span className="text-lg font-extrabold tracking-tight">
          🗺️ KGS — Hotspot &amp; Konu Eşleyici
        </span>
        {statusMsg && (
          <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full animate-bounce-in">
            {statusMsg}
          </span>
        )}
        <div className="ml-auto flex gap-3 text-sm font-bold">
          <Link href="/exams" className="text-blue-200 hover:text-white transition-colors">
            Sınavlar
          </Link>
          <Link href="/" className="text-blue-200 hover:text-white transition-colors">
            ← Ana Panel
          </Link>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 flex-shrink-0 bg-white shadow-lg overflow-y-auto flex flex-col border-r border-slate-200">
          <div className="p-4 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                Sınav Seç
              </label>
              <select
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={selectedExam?.examId || ''}
                onChange={(e) => handleSelectExam(e.target.value)}
              >
                <option value="">— Sınav seçin —</option>
                {exams.map((ex) => (
                  <option key={ex.examId} value={ex.examId}>
                    {ex.title} ({ex.questionCount} soru · %{ex.hotspotCoverage ?? 0})
                  </option>
                ))}
              </select>
            </div>

            {selectedExam && (
              <>
                <div className="border border-blue-100 rounded-2xl p-3 bg-blue-50/70 space-y-3">
                  <p className="text-xs font-extrabold text-blue-700 uppercase">
                    Soru Düzenle / Ekle (Sayfa {currentPage})
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-0.5">Genel #</label>
                      <input
                        type="number"
                        min={1}
                        value={qNum}
                        onChange={(e) => setQNum(Number(e.target.value))}
                        className="w-full border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-0.5">Ders #</label>
                      <input
                        type="number"
                        min={1}
                        value={qSubjNo}
                        onChange={(e) => setQSubjNo(Number(e.target.value))}
                        className="w-full border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-500 block mb-0.5">Cevap</label>
                      <select
                        value={qCorrect}
                        onChange={(e) => setQCorrect(e.target.value as OptionKey)}
                        className="w-full border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white"
                      >
                        {(['A', 'B', 'C', 'D'] as OptionKey[]).map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <select
                      value={qSubject}
                      onChange={(e) => {
                        const sid = e.target.value as SubjectId;
                        setQSubject(sid);
                        setQTopic(getTopicsForSubject(sid)[0]?.id || '');
                      }}
                      className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold bg-white"
                    >
                      {SUBJECT_LIST.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.icon} {s.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={qTopic}
                      onChange={(e) => setQTopic(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-semibold bg-white"
                    >
                      {subjectTopics.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1.5">
                      Şık çiz (tıkla → PDF üzerinde sürükle):
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {(['A', 'B', 'C', 'D'] as OptionKey[]).map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setActiveOption((prev) => (prev === opt ? null : opt))}
                          className={clsx(
                            'py-1.5 rounded-lg font-extrabold text-xs border-2 transition-all',
                            activeOption === opt
                              ? 'scale-95 ring-2 ring-offset-1 border-transparent'
                              : 'border-transparent',
                            opt === 'A' && (activeOption === 'A' ? 'bg-blue-600 text-white ring-blue-600' : 'bg-blue-100 text-blue-700'),
                            opt === 'B' && (activeOption === 'B' ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-emerald-100 text-emerald-700'),
                            opt === 'C' && (activeOption === 'C' ? 'bg-amber-600 text-white ring-amber-600' : 'bg-amber-100 text-amber-700'),
                            opt === 'D' && (activeOption === 'D' ? 'bg-rose-600 text-white ring-rose-600' : 'bg-rose-100 text-rose-700')
                          )}
                        >
                          {opt}
                          {qOptions[opt] ? ' ✓' : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={addQuestion}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
                    >
                      {questions.find((q) => q.question_id === qNum) ? '✏️ Güncelle' : '➕ Ekle'}
                    </button>
                    <button
                      onClick={() => {
                        setQOptions({});
                        setActiveOption(null);
                      }}
                      className="px-3 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-xs font-bold"
                    >
                      ↺
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-extrabold text-slate-500 uppercase mb-2">
                    Sorular ({questions.length})
                  </p>
                  <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
                    {questions.map((q) => {
                      const optCount = Object.keys(q.options || {}).length;
                      return (
                        <div
                          key={q.question_id}
                          onClick={() => loadQuestion(q)}
                          className={clsx(
                            'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border cursor-pointer text-xs transition-colors',
                            q.question_id === qNum
                              ? 'bg-blue-50 border-blue-400'
                              : optCount < 4
                              ? 'bg-amber-50/70 border-amber-200 hover:bg-amber-100/60'
                              : 'bg-slate-50 border-slate-200 hover:bg-blue-50'
                          )}
                        >
                          <span className="font-extrabold text-blue-700 w-6">#{q.question_id}</span>
                          <span className="text-[11px] text-slate-500">S.{q.page}</span>
                          <span className={clsx('text-[10px] font-extrabold px-1.5 rounded', OPTION_LABEL_COLORS[q.correct_option])}>
                            {q.correct_option}
                          </span>
                          <span className="text-[10px] text-slate-400 ml-auto font-mono">
                            {optCount}/4
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteQuestion(q.question_id);
                            }}
                            className="text-rose-400 hover:text-rose-600 font-bold ml-1"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {questions.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <button
                      onClick={downloadJson}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl text-sm transition-colors"
                    >
                      💾 JSON İndir
                    </button>
                    <button
                      onClick={() => setShowJson((v) => !v)}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs"
                    >
                      {showJson ? '▲ JSON Gizle' : '▼ JSON Görüntüle'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {showJson && questions.length > 0 && (
            <div className="border-t border-slate-200 p-3 bg-slate-900">
              <pre className="text-[11px] text-emerald-300 font-mono overflow-auto max-h-56 whitespace-pre-wrap break-all">
                {JSON.stringify(buildPayload(), null, 2)}
              </pre>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden bg-slate-200">
          {!selectedExam ? (
            <div className="flex flex-1 items-center justify-center text-slate-400 flex-col gap-3">
              <div className="text-6xl">📄</div>
              <p className="font-bold text-lg">Soldan bir sınav seçerek hotspotları incele veya düzenle</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-4 py-2 bg-slate-300 shadow-sm flex-shrink-0">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="px-4 py-1.5 bg-white rounded-lg shadow text-xs font-extrabold disabled:opacity-40"
                >
                  ◀ Önceki
                </button>
                <span className="text-xs font-extrabold text-slate-700">
                  Sayfa {currentPage} / {numPages || '?'}
                </span>
                <button
                  disabled={!numPages || currentPage >= numPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-4 py-1.5 bg-white rounded-lg shadow text-xs font-extrabold disabled:opacity-40"
                >
                  Sonraki ▶
                </button>
              </div>

              <div className="flex-1 overflow-auto p-4">
                <div ref={pdfWrapRef} className="relative max-w-4xl mx-auto bg-white shadow-xl">
                  <Document
                    file={assetUrl(selectedExam.filename)}
                    onLoadSuccess={({ numPages: n }) => setNumPages(n)}
                  >
                    <div
                      ref={containerRef}
                      className={clsx(
                        'relative select-none',
                        activeOption ? 'cursor-crosshair' : 'cursor-default'
                      )}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      onMouseLeave={() => {
                        if (isDrawing) {
                          setIsDrawing(false);
                          setDragStart(null);
                          setDragCurrent(null);
                        }
                      }}
                    >
                      <Page
                        pageNumber={currentPage}
                        width={pdfWidth || undefined}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />

                      {pageHotspots.map((q) =>
                        (Object.entries(q.options || {}) as [OptionKey, HotspotOption][]).map(
                          ([opt, coords]) => (
                            <div
                              key={`${q.question_id}-${opt}`}
                              className={clsx(
                                'absolute border-2 flex items-center justify-center pointer-events-none',
                                OPTION_COLORS[opt]
                              )}
                              style={coords}
                            >
                              <span
                                className={clsx(
                                  'text-[10px] font-extrabold px-1 rounded leading-none',
                                  OPTION_LABEL_COLORS[opt]
                                )}
                              >
                                #{q.question_id}·{opt}
                                {opt === q.correct_option ? '✓' : ''}
                              </span>
                            </div>
                          )
                        )
                      )}

                      {(Object.entries(qOptions) as [OptionKey, HotspotOption][]).map(
                        ([opt, coords]) => (
                          <div
                            key={`edit-${opt}`}
                            className={clsx(
                              'absolute border-2 border-dashed flex items-center justify-center pointer-events-none',
                              OPTION_COLORS[opt]
                            )}
                            style={coords}
                          >
                            <span
                              className={clsx(
                                'text-[10px] font-extrabold px-1 rounded',
                                OPTION_LABEL_COLORS[opt]
                              )}
                            >
                              {opt}★
                            </span>
                          </div>
                        )
                      )}

                      {previewStyle && activeOption && (
                        <div
                          className={clsx(
                            'absolute border-2 border-dashed pointer-events-none',
                            OPTION_COLORS[activeOption]
                          )}
                          style={previewStyle}
                        />
                      )}
                    </div>
                  </Document>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
