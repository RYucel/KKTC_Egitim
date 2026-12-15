import dynamic from 'next/dynamic';

const HotspotMapper = dynamic(() => import('@/components/admin/HotspotMapper'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center text-slate-400 font-bold">
      Hotspot eşleyici yükleniyor…
    </div>
  ),
});

export const metadata = { title: 'Hotspot Eşleyici | KGS Hazırlık' };

export default function MapperPage() {
  return <HotspotMapper />;
}
