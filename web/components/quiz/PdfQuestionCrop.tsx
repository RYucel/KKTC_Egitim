'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { PDF_WORKER_URL, assetUrl } from '@/lib/base-path';
import type { HotspotOption } from '@/lib/types';

pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

interface Props {
  pdfFilename: string;
  page: number;
  questionBox?: HotspotOption;
  examTitle: string;
}

function parsePct(v?: string, fallback = 0): number {
  if (!v) return fallback;
  const n = parseFloat(v.replace('%', ''));
  return Number.isFinite(n) ? n : fallback;
}

export default function PdfQuestionCrop({ pdfFilename, page, questionBox, examTitle }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [wrapWidth, setWrapWidth] = useState(640);
  const [pageRatio, setPageRatio] = useState(1.414);
  const [showFullPage, setShowFullPage] = useState(false);

  useEffect(() => {
    setShowFullPage(false);
  }, [pdfFilename, page, questionBox]);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 100) setWrapWidth(entry.contentRect.width);
      }
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const topPct = Math.max(0, parsePct(questionBox?.top, 6) - 2);
  const heightPct = Math.min(100 - topPct, parsePct(questionBox?.height, 42) + 4);

  const renderedHeight = wrapWidth * pageRatio;
  const cropOffsetY = (topPct / 100) * renderedHeight;
  const cropHeight = Math.max(160, (heightPct / 100) * renderedHeight);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-bold">
          📄 Gerçek KGS Kitapçığı · {examTitle} (Sayfa {page})
        </span>
        <button
          type="button"
          onClick={() => setShowFullPage((v) => !v)}
          className="font-extrabold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition-colors"
        >
          {showFullPage ? '✂️ Soruya Odaklan' : '🔍 Tam Sayfayı Gör'}
        </button>
      </div>

      <div
        ref={wrapRef}
        className="w-full rounded-2xl border border-slate-200 bg-white shadow-inner overflow-hidden relative"
        style={
          showFullPage
            ? { maxHeight: '72vh', overflowY: 'auto' }
            : { height: `${Math.round(cropHeight)}px` }
        }
      >
        <div
          style={
            showFullPage
              ? undefined
              : { transform: `translateY(-${Math.round(cropOffsetY)}px)` }
          }
        >
          <Document
            file={assetUrl(pdfFilename)}
            loading={
              <div className="h-56 flex items-center justify-center text-blue-500 font-bold text-sm gap-2">
                <span className="animate-spin text-2xl">⟳</span>
                <span>Kitapçık sayfası yükleniyor…</span>
              </div>
            }
            error={
              <div className="h-40 flex items-center justify-center text-rose-500 font-bold text-sm">
                PDF sayfası yüklenemedi.
              </div>
            }
          >
            <Page
              pageNumber={page}
              width={wrapWidth}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              onLoadSuccess={(p) => {
                if (p.originalWidth > 0) {
                  setPageRatio(p.originalHeight / p.originalWidth);
                }
              }}
            />
          </Document>
        </div>
      </div>
    </div>
  );
}
