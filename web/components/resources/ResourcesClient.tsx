'use client';

import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { assetUrl } from '@/lib/base-path';
import {
  fetchAnalysis,
  fetchBooks,
  type AnalysisData,
  type BooksData,
} from '@/lib/client-data';

export default function ResourcesClient() {
  const [books, setBooks] = useState<BooksData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchBooks(), fetchAnalysis()]).then(([b, a]) => {
      setBooks(b);
      setAnalysis(a);
      setLoading(false);
    });
  }, []);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
            📖 Ders Kitapları &amp; KGS Sınav Analizi
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            KKTC Talim ve Terbiye Dairesi resmî 5. sınıf ders kitapları ve geçmiş yıllar KGS sınav zorluk analizi.
          </p>
        </div>

        {loading && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400 font-bold">
            Kaynaklar yükleniyor…
          </div>
        )}

        {/* Official Textbooks */}
        {books && (
          <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">
                📚 {books.grade}. Sınıf Resmî Ders Kitapları
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{books.source}</p>
              {books.note && <p className="text-xs text-blue-600 mt-1 font-semibold">{books.note}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {books.subjects.map((subj) => (
                <div
                  key={subj.name}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                >
                  <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                    <span>{subj.icon}</span>
                    <span>{subj.name}</span>
                  </h3>
                  <ul className="space-y-1.5">
                    {subj.books.map((bk) => (
                      <li key={bk.url}>
                        <a
                          href={bk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                        >
                          <span>📄</span>
                          <span>{bk.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* KGS Exam Statistical Analysis */}
        {analysis && (
          <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-extrabold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full">
                {analysis.period}
              </span>
              <h2 className="text-xl font-extrabold text-slate-800 mt-2">{analysis.title}</h2>
              {analysis.intro && <p className="text-sm text-slate-600 mt-2">{analysis.intro}</p>}
            </div>

            {analysis.tldr && (
              <div
                className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-950 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: analysis.tldr }}
              />
            )}

            {/* Charts grid */}
            {analysis.charts && analysis.charts.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {analysis.charts.map((ch) => (
                  <figure
                    key={ch.src}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2"
                  >
                    <h3 className="font-extrabold text-slate-800 text-sm">{ch.title}</h3>
                    <img
                      src={assetUrl(ch.src)}
                      alt={ch.title}
                      className="w-full rounded-xl border border-slate-200 bg-white"
                      loading="lazy"
                    />
                    <figcaption className="text-xs text-slate-500 leading-relaxed">
                      {ch.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {/* Tips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.studentTips && analysis.studentTips.length > 0 && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-2">
                  <h3 className="font-extrabold text-blue-900 text-sm">🎒 Öğrenciler İçin İpuçları</h3>
                  <ul className="space-y-1.5 text-xs text-blue-950 list-disc pl-4">
                    {analysis.studentTips.map((tip, i) => (
                      <li key={i} dangerouslySetInnerHTML={{ __html: tip }} />
                    ))}
                  </ul>
                </div>
              )}

              {analysis.teacherTips && analysis.teacherTips.length > 0 && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
                  <h3 className="font-extrabold text-emerald-900 text-sm">
                    👩‍🏫 Veli ve Öğretmenler İçin
                  </h3>
                  <ul className="space-y-1.5 text-xs text-emerald-950 list-disc pl-4">
                    {analysis.teacherTips.map((tip, i) => (
                      <li key={i} dangerouslySetInnerHTML={{ __html: tip }} />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
