export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Prefix any root-relative static asset path (PDF, JSON, image, worker)
 * with Next.js basePath so it works identically on:
 * - GitHub Pages (/KKTC_Egitim/...)
 * - Cloudflare Pages (/...)
 * - Local dev (/...)
 */
export function assetUrl(relPath: string): string {
  const clean = relPath.startsWith('/') ? relPath : `/${relPath}`;
  return `${BASE_PATH}${encodeURI(clean)}`;
}

export const PDF_WORKER_URL = `${BASE_PATH}/pdf.worker.min.mjs`;
