'use client';

import { useState, useRef } from 'react';
import { Mic, Square, CheckCircle2, X, Loader2, Volume2 } from 'lucide-react';

interface Arac {
  id: string;
  plaka: string;
  arac_tipi: string;
  kasa_tipi: string;
  max_hacim_m3: number;
  max_palet: number;
  max_tonaj: number;
}

interface SesliIlanData {
  transkript?: string;
  cikis_il?: string | null;
  cikis_ilce?: string | null;
  varis_il?: string | null;
  varis_ilce?: string | null;
  tarih?: string | null;
  zaman_dilimi?: string | null;
  hacim_m3?: number | null;
  palet_sayisi?: number | null;
  odeme_sekli?: string | null;
  aciklama?: string | null;
  eksik_alanlar?: string[];
  tamam_mi?: boolean;
  soru?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  arac: Arac;
  onYayinla: (data: SesliIlanData) => Promise<void>;
}

export default function SesliAsistanModal({ isOpen, onClose, arac, onYayinla }: Props) {
  const [kayitDurumu, setKayitDurumu] = useState<'bosta' | 'dinliyor' | 'isliyor'>('bosta');
  const [ilanData, setIlanData] = useState<SesliIlanData | null>(null);
  const [mesaj, setMesaj] = useState(
    'Mikrofona bas ve konuş: "Konya\'da boşaldım, yarın sabah İnegöl\'e dönüyorum, yarısı boş."'
  );
  const [yayinlaniyor, setYayinlaniyor] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  if (!isOpen) return null;

  const sesliOku = (metin: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(metin);
    utter.lang = 'tr-TR';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const kaydiBaslat = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await sesiGonder(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setKayitDurumu('dinliyor');
    } catch {
      setMesaj('Mikrofon izni verilmedi. Lütfen tarayıcı ayarlarından izin verin.');
    }
  };

  const kaydiDurdur = () => {
    if (mediaRecorderRef.current && kayitDurumu === 'dinliyor') {
      mediaRecorderRef.current.stop();
      setKayitDurumu('isliyor');
    }
  };

  const sesiGonder = async (blob: Blob) => {
    const formData = new FormData();
    formData.append('audio', blob, 'ses.webm');
    formData.append('arac', JSON.stringify(arac));
    if (ilanData) formData.append('prevData', JSON.stringify(ilanData));

    try {
      const res = await fetch('/api/sesli-ilan', { method: 'POST', body: formData });
      const data: SesliIlanData = await res.json();
      setIlanData(data);
      if (data.soru) {
        setMesaj(data.soru);
        sesliOku(data.soru);
      }
    } catch {
      setMesaj('Bağlantı hatası oldu, tekrar deneyelim.');
    } finally {
      setKayitDurumu('bosta');
    }
  };

  const handleYayinla = async () => {
    if (!ilanData) return;
    setYayinlaniyor(true);
    await onYayinla(ilanData);
    setYayinlaniyor(false);
    setIlanData(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Sesli İlan Asistanı</h2>
            <p className="text-xs font-medium text-emerald-700">
              ✓ {arac.plaka} · {arac.arac_tipi} ({arac.kasa_tipi})
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-start gap-3">
            <Volume2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
            <p className="text-base font-medium leading-relaxed text-slate-800">{mesaj}</p>
          </div>
        </div>

        {ilanData && (
          <div className="mb-5 grid grid-cols-2 gap-2.5 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="text-xs text-slate-500">Nereden</span>
              <p className="font-bold text-slate-900">
                {ilanData.cikis_il || '—'} {ilanData.cikis_ilce ? `(${ilanData.cikis_ilce})` : ''}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="text-xs text-slate-500">Nereye</span>
              <p className="font-bold text-slate-900">
                {ilanData.varis_il || '—'} {ilanData.varis_ilce ? `(${ilanData.varis_ilce})` : ''}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="text-xs text-slate-500">Tarih / Saat</span>
              <p className="font-bold text-slate-900">
                {ilanData.tarih || '—'} {ilanData.zaman_dilimi ? `· ${ilanData.zaman_dilimi}` : ''}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <span className="text-xs text-slate-500">Boş Alan</span>
              <p className="font-bold text-slate-900">
                {ilanData.hacim_m3 ? `${ilanData.hacim_m3} m³` : ''}{' '}
                {ilanData.palet_sayisi ? `· ${ilanData.palet_sayisi} Palet` : ''}
                {!ilanData.hacim_m3 && !ilanData.palet_sayisi ? '—' : ''}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col items-center gap-3">
          {kayitDurumu === 'isliyor' ? (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Loader2 className="h-9 w-9 animate-spin" />
            </div>
          ) : kayitDurumu === 'dinliyor' ? (
            <button
              onClick={kaydiDurdur}
              className="flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-red-600 text-white shadow-lg"
            >
              <Square className="h-8 w-8 fill-current" />
            </button>
          ) : (
            <button
              onClick={kaydiBaslat}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg active:scale-95"
            >
              <Mic className="h-9 w-9" />
            </button>
          )}
          <span className="text-sm font-medium text-slate-500">
            {kayitDurumu === 'dinliyor'
              ? 'Dinliyorum... Bitince dokun'
              : kayitDurumu === 'isliyor'
              ? 'Anlıyorum, biraz bekle...'
              : ilanData?.tamam_mi
              ? 'Eklemek istediğin bir şey varsa tekrar dokun'
              : 'Konuşmak için dokun'}
          </span>

          {ilanData?.tamam_mi && (
            <button
              onClick={handleYayinla}
              disabled={yayinlaniyor}
              className="mt-2 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-lg font-bold text-white shadow-md active:scale-98 disabled:opacity-60"
            >
              <CheckCircle2 className="h-6 w-6" />
              {yayinlaniyor ? 'Yayınlanıyor...' : 'İLANI YAYINLA'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}