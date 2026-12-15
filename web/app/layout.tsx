import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';
import { ProfileProvider } from '@/components/providers/ProfileProvider';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
});

export const metadata: Metadata = {
  title: 'KGS Hazırlık — KKTC Kolejlere Giriş Sınav Platformu',
  description:
    'KKTC 5. sınıf öğrencileri için çıkmış KGS-1 & KGS-2 sınavları, akıllı eksik konu analizi, yanlış defteri ve kişiselleştirilmiş quizler.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={nunito.variable}>
      <body className="font-nunito bg-slate-50 text-slate-800 min-h-screen antialiased">
        <ProfileProvider>{children}</ProfileProvider>
      </body>
    </html>
  );
}
