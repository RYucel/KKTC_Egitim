import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const target = process.argv[2] || 'cloudflare';
const webDir = path.resolve(process.cwd());
const repoRoot = path.resolve(webDir, '..');
const outDir = path.join(webDir, 'out');

const basePath = target === 'ghpages' ? '/KKTC_Egitim' : '';
console.log(`[build-target] target=${target} NEXT_PUBLIC_BASE_PATH="${basePath}"`);

execSync('npx next build', {
  cwd: webDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
});

// Copy repository static content (PDFs, JSON datasets, analysis charts) into out/
const dirsToCopy = [
  '2016',
  '2017',
  '2018',
  '2019',
  '2020',
  '2021',
  '2022',
  '2023',
  '2024',
  '2025',
  '2026',
  'data',
  'Sinav_Verisi',
  '_Kaynak_Kilavuz',
];

for (const d of dirsToCopy) {
  const src = path.join(repoRoot, d);
  const dst = path.join(outDir, d);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dst, { recursive: true, force: true });
    console.log(`[build-target] copied ${d}/ -> out/${d}/`);
  }
}

// Required for GitHub Pages so _next/ assets are never skipped by Jekyll
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
console.log('[build-target] wrote out/.nojekyll — DONE!');
