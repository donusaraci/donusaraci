import Link from 'next/link';

const ORNEK_ILANLAR = [
  { id: '1', tip: 'Yük', rota: 'Konya (Selçuklu) → Bursa (İnegöl)', zaman: 'Bugün 14:00', detay: '15 m³ · 6 Palet · Peşin/Havale', kisi: 'Marmara Mobilya Ambarı' },
  { id: '2', tip: 'Araç', rota: 'Denizli (Honaz) → Bursa (İnegöl)', zaman: 'Yarın 09:00', detay: '16 BNS 123 · 20 m³ · 7 Palet', kisi: 'Ahmet Kaya' },
];

export default function RadarPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] p-4 max-w-2xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-6 pt-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Canlı Radar</h1>
          <p className="text-xs text-slate-500">donusaraci.com · Dönüş havuzu</p>
        </div>
        <Link href="/ilan-ver" className="px-4 h-11 rounded-xl bg-[#F97316] text-white font-bold text-sm flex items-center">
          + İlan Ver
        </Link>
      </div>
      <div className="space-y-3">
        {ORNEK_ILANLAR.map((item) => (
          <div key={item.id} className="bg-white border border-[#E2E8F0] rounded-3xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F97316]">{item.tip}</span>
              <span className="text-xs font-semibold text-slate-500">{item.zaman}</span>
            </div>
            <h2 className="text-base font-extrabold text-[#0F172A] mt-2">{item.rota}</h2>
            <p className="text-xs font-medium text-slate-600 mt-1">{item.detay}</p>
            <p className="text-xs font-bold text-[#16A34A] mt-2">✓ {item.kisi}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
