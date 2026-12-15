'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { useProfile } from '@/components/providers/ProfileProvider';
import { TARGET_COLLEGES } from '@/lib/curriculum';

const AVATARS = ['🦊', '🦉', '🦁', '🐼', '🚀', '🌟', '🐬', '🦄'];

const NAV_ITEMS = [
  { href: '/', label: 'Ana Panel', icon: '🏠' },
  { href: '/exams', label: 'Eski Sınavlar', icon: '📚' },
  { href: '/quiz', label: 'Quiz Stüdyosu', icon: '⚡' },
  { href: '/analytics', label: 'Eksik Analizi', icon: '📊' },
  { href: '/mistakes', label: 'Yanlış Defteri', icon: '🔁' },
  { href: '/resources', label: 'Kitaplar & Rapor', icon: '📖' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    analytics,
    profiles,
    profileId,
    setProfileId,
    createProfile,
    updateProfile,
    exportBackup,
    importBackup,
  } = useProfile();

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [creatingNew, setCreatingNew] = useState(false);
  const [formName, setFormName] = useState('');
  const [formAvatar, setFormAvatar] = useState('🦊');
  const [formCollege, setFormCollege] = useState(TARGET_COLLEGES[0]);
  const [backupMsg, setBackupMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeProfile = analytics?.profile;
  const activeMistakes = analytics?.totals.activeMistakesCount ?? 0;

  const openProfileModal = () => {
    setCreatingNew(false);
    setBackupMsg('');
    setFormName(activeProfile?.name ?? 'KGS Öğrencisi');
    setFormAvatar(activeProfile?.avatar ?? '🦊');
    setFormCollege(activeProfile?.targetCollege ?? TARGET_COLLEGES[0]);
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    if (creatingNew) {
      await createProfile({
        name: formName.trim(),
        avatar: formAvatar,
        targetCollege: formCollege,
      });
    } else {
      await updateProfile({
        name: formName.trim(),
        avatar: formAvatar,
        targetCollege: formCollege,
      });
    }
    setProfileModalOpen(false);
  };

  const handleDownloadBackup = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kgs-yedek-${profileId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('💾 Yedek indirildi!');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      importBackup(txt);
      setBackupMsg('✅ Yedek başarıyla geri yüklendi!');
      setTimeout(() => setProfileModalOpen(false), 1000);
    } catch {
      setBackupMsg('❌ Geçersiz yedek dosyası.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform">
              🎓
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-slate-800 text-base block">KGS Hazırlık</span>
              <span className="text-[11px] font-bold text-blue-600 block">KKTC 5. Sınıf</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 ml-3">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/' || pathname === ''
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'px-3 py-2 rounded-xl text-xs xl:text-sm font-bold flex items-center gap-1.5 transition-all whitespace-nowrap',
                    active
                      ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                  {item.href === '/mistakes' && activeMistakes > 0 && (
                    <span className="ml-0.5 text-[10px] font-extrabold bg-rose-500 text-white px-1.5 py-0.5 rounded-full leading-none">
                      {activeMistakes}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            {activeProfile && (
              <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-full text-xs font-extrabold">
                <span>🔥</span>
                <span>{activeProfile.streakDays} gün</span>
                <span className="text-amber-300">·</span>
                <span>{activeProfile.xp} XP</span>
              </div>
            )}

            <button
              onClick={openProfileModal}
              className="flex items-center gap-2 bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-full pl-2 pr-3 py-1 transition-colors"
              title="Öğrenci Profili ve Yedekleme"
            >
              <span className="text-xl leading-none">{activeProfile?.avatar ?? '🦊'}</span>
              <span className="text-xs font-extrabold text-slate-700 max-w-[110px] truncate">
                {activeProfile?.name ?? 'Öğrenci'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile / tablet subnav */}
        <nav className="lg:hidden flex items-center gap-1 overflow-x-auto px-3 pb-2 border-t border-slate-100 pt-2">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/' || pathname === ''
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1',
                  active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                )}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {item.href === '/mistakes' && activeMistakes > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] px-1.5 rounded-full">
                    {activeMistakes}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto space-y-1.5">
          <p>
            Sorular ve cevap anahtarları{' '}
            <a
              href="https://www.mebnet.net/MEBDuyurular"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline font-bold"
            >
              KKTC Milli Eğitim Bakanlığı
            </a>
            &apos;na aittir ve yalnızca ücretsiz eğitim amaçlı sunulmaktadır. Bu site resmî bir
            kaynak değildir; hesaplanan puanlar yalnızca pratik amaçlıdır.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
            <Link href="/admin/mapper" className="hover:text-blue-600 font-semibold">
              ⚙️ Hotspot Eşleyici
            </Link>
            <span>·</span>
            <a
              href="https://github.com/RYucel/KKTC_Egitim"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 font-semibold"
            >
              GitHub Açık Kaynak
            </a>
          </div>
        </div>
      </footer>

      {/* Profile Modal */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setProfileModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 animate-bounce-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-slate-800">
                {creatingNew ? 'Yeni Öğrenci Profili' : 'Öğrenci Profili'}
              </h2>
              <button
                onClick={() => setProfileModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold"
              >
                ×
              </button>
            </div>

            {profiles.length > 1 && !creatingNew && (
              <div className="mb-4">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">Profil Değiştir</p>
                <div className="flex flex-wrap gap-2">
                  {profiles.map((p) => (
                    <button
                      key={p.profileId}
                      type="button"
                      onClick={() => {
                        setProfileId(p.profileId);
                        setProfileModalOpen(false);
                      }}
                      className={clsx(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                        p.profileId === profileId
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                      )}
                    >
                      <span>{p.avatar}</span>
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1.5">
                  Avatar Seç
                </label>
                <div className="grid grid-cols-8 gap-1.5">
                  {AVATARS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setFormAvatar(av)}
                      className={clsx(
                        'text-2xl p-1.5 rounded-xl border-2 transition-all',
                        formAvatar === av
                          ? 'border-blue-500 bg-blue-50 scale-110'
                          : 'border-transparent bg-slate-50 hover:bg-slate-100'
                      )}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                  Öğrenci Adı
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Örn: Ada Yılmaz"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">
                  Hedef Kolej
                </label>
                <select
                  value={formCollege}
                  onChange={(e) => setFormCollege(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {TARGET_COLLEGES.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 rounded-xl text-sm transition-colors"
                >
                  {creatingNew ? 'Profil Oluştur' : 'Kaydet'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (creatingNew) {
                      setCreatingNew(false);
                      setFormName(activeProfile?.name ?? '');
                    } else {
                      setCreatingNew(true);
                      setFormName('');
                      setFormAvatar('🚀');
                    }
                  }}
                  className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {creatingNew ? 'İptal' : '+ Yeni Öğrenci'}
                </button>
              </div>
            </form>

            {/* Backup & Restore */}
            <div className="mt-5 pt-4 border-t border-slate-200 space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase">
                İlerleme Yedekle / Başka Cihaza Aktar
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs"
                >
                  💾 Yedek İndir (.json)
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs"
                >
                  📂 Yedek Yükle
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>
              {backupMsg && <p className="text-xs font-bold text-blue-600">{backupMsg}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
