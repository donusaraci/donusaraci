'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, Truck, Package, CheckCircle2, Minus, Plus, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import SesliAsistanModal from '@/components/SesliAsistanModal';

interface Arac {
  id: string;
  plaka: string;
  arac_tipi: string;
  kasa_tipi: string;
  max_hacim_m3: number;
  max_palet: number;
  max_tonaj: number;
}

const POPULER_ILLER = [
  'Bursa', 'Konya', 'Denizli', 'İstanbul', 'Ankara',
  'İzmir', 'Antalya', 'Afyonkarahisar', 'Kütahya', 'Eskişehir',
  'Kayseri', 'Gaziantep', 'Kocaeli', 'FARK_ETMEZ'
];

export default function IlanVerPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [rol, setRol] = useState<'sofor' | 'yuk_veren'>('sofor');
  const [araclar, setAraclar] = useState<Arac[]>([]);
  const [seciliArac, setSeciliArac] = useState<Arac | null>(null);
  const [sesliModalAcik, setSesliModalAcik] = useState(false);

  const [cikisIl, setCikisIl] = useState('Konya');
  const [cikisIlce, setCikisIlce] = useState('');
  const [varisIl, setVarisIl] = useState('Bursa');
  const [varisIlce, setVarisIlce] = useState('İnegöl');
  const [tarih, setTarih] = useState(() => new Date().toISOString().split('T')[0]);
  const [zamanDilimi, setZamanDilimi] = useState('Sabah');
  const [hacimM3, setHacimM3] = useState(15);
  const [paletSayisi, setPaletSayisi] = useState(5);
  const [yukCinsi, setYukCinsi] = useState('');
  const [odemeSekli, setOdemeSekli] = useState('Teslimatta Nakit/Havale');
  const [aciklama, setAciklama] = useState('');

  useEffect(() => {
    async function yukle() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('rol')
        .eq('id', user.id)
        .single();

      const kullaniciRol = profile?.rol === 'yuk_veren' ? 'yuk_veren' : 'sofor';
      setRol(kullaniciRol);

      if (kullaniciRol === 'sofor') {
        const { data: aracData } = await supabase
          .from('araclar')
          .select('*')
          .eq('user_id', user.id);

        if (aracData && aracData.length > 0) {
          setAraclar(aracData);
          setSeciliArac(aracData[0]);
        }
      }
      setLoading(false);
    }
    yukle();
  }, [router, supabase]);

  const ilaniKaydet = async (sesliData?: any) => {
    setKaydediliyor(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const payload = sesliData
      ? {
          user_id: user.id,
          tip: rol === 'sofor' ? 'bos_arac' : 'yuk_var',
          arac_id: seciliArac?.id ?? null,
          cikis_il: sesliData.cikis_il || cikisIl,
          cikis_ilce: sesliData.cikis_ilce || null,
          varis_il: sesliData.varis_il || varisIl,
          varis_ilce: sesliData.varis_ilce || null,
          tarih: sesliData.tarih || tarih,
          zaman_dilimi: sesliData.zaman_dilimi || zamanDilimi,
          hacim_m3: sesliData.hacim_m3 ?? hacimM3,
          palet_sayisi: sesliData.palet_sayisi ?? null,
          odeme_sekli: sesliData.odeme_sekli || odemeSekli,
          aciklama: sesliData.aciklama || null,
          sesli_giris_mi: true,
          ham_transkript: sesliData.transkript || null,
          durum: 'aktif',
        }
      : {
          user_id: user.id,
          tip: rol === 'sofor' ? 'bos_arac' : 'yuk_var',
          arac_id: seciliArac?.id ?? null,
          cikis_il: cikisIl,
          cikis_ilce: cikisIlce || null,
          varis_il: varisIl,
          varis_ilce: varisIlce || null,
          tarih,
          zaman_dilimi: zamanDilimi,
          hacim_m3: hacimM3,
          palet_sayisi: paletSayisi,
          yuk_cinsi: rol === 'yuk_veren' ? yukCinsi : null,
          odeme_sekli: odemeSekli,
          aciklama: aciklama || null,
          sesli_giris_mi: false,
          durum: 'aktif',
        };

    const { error } = await supabase.from('ilanlar').insert(payload);
    setKaydediliyor(false);

    if (error) {
      alert('İlan kaydedilirken hata oluştu: ' + error.message);
      return;
    }

    router.push('/radar');
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-5">
      <h1 className="mb-1 text-2xl font-extrabold text-slate-900">
        {rol === 'sofor' ? 'Boş Araç Bildir' : 'Dönüş Yükü Ekle'}
      </h1>
      <p className="mb-5 text-sm text-slate-500">
        {rol === 'sofor'
          ? 'Konuşarak veya aşağıdaki alanları doldurarak saniyeler içinde yayınla.'
          : 'Dönüş aracı yakala, nakliye maliyetini düşür.'}
      </p>

      {rol === 'sofor' && seciliArac && (
        <button
          onClick={() => setSesliModalAcik(true)}
          className="mb-6 flex w-full items-center justify-between rounded-2xl bg-slate-900 p-4 text-left text-white shadow-lg active:scale-[0.99]"
        >
          <div>
            <span className="inline-block rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold">
              EN HIZLI YOL
            </span>
            <p className="mt-1 text-lg font-bold">Söyle, İlanını Ben Gireyim</p>
            <p className="text-xs text-slate-300">
              {seciliArac.plaka} · {seciliArac.arac_tipi} ({seciliArac.kasa_tipi})
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
            <Mic className="h-7 w-7" />
          </div>
        </button>
      )}

      {rol === 'sofor' && araclar.length > 0 && (
        <div className="mb-5">
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
            Aracın (Onaylı)
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {araclar.map((a) => (
              <button
                key={a.id}
                onClick={() => setSeciliArac(a)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold ${
                  seciliArac?.id === a.id
                    ? 'border-orange-500 bg-orange-50 text-orange-900'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <Truck className="h-4 w-4" />
                {a.plaka}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Nereden (İl)</label>
            <select
              value={cikisIl}
              onChange={(e) => setCikisIl(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
            >
              {POPULER_ILLER.filter((il) => il !== 'FARK_ETMEZ').map((il) => (
                <option key={il} value={il}>{il}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Nereye (İl)</label>
            <select
              value={varisIl}
              onChange={(e) => setVarisIl(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900"
            >
              {POPULER_ILLER.map((il) => (
                <option key={il} value={il}>
                  {il === 'FARK_ETMEZ' ? 'Her Yön / Fark Etmez' : il}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="İlçe (Örn: Selçuklu)"
            value={cikisIlce}
            onChange={(e) => setCikisIlce(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 px-3 text-sm"
          />
          <input
            type="text"
            placeholder="İlçe (Örn: İnegöl)"
            value={varisIlce}
            onChange={(e) => setVarisIlce(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 px-3 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Tarih</label>
            <input
              type="date"
              value={tarih}
              onChange={(e) => setTarih(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Zaman</label>
            <select
              value={zamanDilimi}
              onChange={(e) => setZamanDilimi(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold"
            >
              <option value="Hemen">Hemen</option>
              <option value="Sabah">Sabah</option>
              <option value="Öğleden Sonra">Öğleden Sonra</option>
              <option value="Akşam">Akşam</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <span className="mb-2 block text-center text-xs font-bold text-slate-500">
              {rol === 'sofor' ? 'Boş Alan (m³)' : 'Yük Hacmi (m³)'}
            </span>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setHacimM3((v) => Math.max(1, v - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="text-lg font-extrabold text-slate-900">{hacimM3}</span>
              <button
                type="button"
                onClick={() => setHacimM3((v) => v + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <span className="mb-2 block text-center text-xs font-bold text-slate-500">Palet Sayısı</span>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPaletSayisi((v) => Math.max(0, v - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="text-lg font-extrabold text-slate-900">{paletSayisi}</span>
              <button
                type="button"
                onClick={() => setPaletSayisi((v) => v + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {rol === 'yuk_veren' && (
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Yük Cinsi</label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3">
              <Package className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Örn: Koltuk takımı, mobilya, yedek parça"
                value={yukCinsi}
                onChange={(e) => setYukCinsi(e.target.value)}
                className="h-12 w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-500">Ödeme Şekli</label>
          <select
            value={odemeSekli}
            onChange={(e) => setOdemeSekli(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold"
          >
            <option value="Teslimatta Nakit/Havale">Teslimatta Nakit / Havale</option>
            <option value="7 Gün Vadeli">7 Gün Vadeli</option>
            <option value="15 Gün Vadeli">15 Gün Vadeli</option>
          </select>
        </div>

        <textarea
          rows={2}
          placeholder="Kısa not (Örn: Forklift var, istiflenebilir)"
          value={aciklama}
          onChange={(e) => setAciklama(e.target.value)}
          className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none"
        />

        <button
          onClick={() => ilaniKaydet()}
          disabled={kaydediliyor}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 text-base font-extrabold text-white shadow-md active:scale-[0.99] disabled:opacity-60"
        >
          <CheckCircle2 className="h-5 w-5" />
          {kaydediliyor
            ? 'Yayınlanıyor...'
            : rol === 'sofor'
            ? 'BOŞ ARACIMI YAYINLA'
            : 'YÜK İLANINI YAYINLA'}
        </button>
      </div>

      {seciliArac && (
        <SesliAsistanModal
          isOpen={sesliModalAcik}
          onClose={() => setSesliModalAcik(false)}
          arac={seciliArac}
          onYayinla={ilaniKaydet}
        />
      )}
    </div>
  );
}