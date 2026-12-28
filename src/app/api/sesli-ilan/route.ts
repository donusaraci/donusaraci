import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    const prevJson = formData.get('prevData') as string | null;
    const aracJson = formData.get('arac') as string | null;

    if (!audioFile) {
      return NextResponse.json({ error: 'Ses dosyası bulunamadı.' }, { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString('base64');
    const bugun = new Date().toISOString().split('T')[0];

    const arac = aracJson ? JSON.parse(aracJson) : null;
    const aracBilgisi = arac
      ? `Şoförün kayıtlı onaylı aracı: ${arac.plaka} - ${arac.arac_tipi} (${arac.kasa_tipi}), Max Kapasite: ${arac.max_hacim_m3} m³, ${arac.max_palet} Palet, ${arac.max_tonaj} Ton.`
      : 'Şoförün kayıtlı araç bilgisi bulunamadı.';

    const systemPrompt = `
Sen Türkiye'deki kamyoncu ve nakliyeci esnafı için çalışan sıcak, pratik ve saygılı bir sesli ilan asistanısın.
Bugünün tarihi: ${bugun}.
${aracBilgisi}

Görevlerin:
1. Şoförün Türkçe ses kaydını dinle ve ne dediğini "transkript" alanına yaz.
2. Önceki bilinen veriler varsa (${prevJson || 'yok'}), yeni söylenen bilgilerle birleştir.
3. "Yarısı boş", "üçte biri boş", "tamamen boş" gibi ifadeleri kayıtlı aracın max kapasitesine (${arac?.max_hacim_m3 || 0} m³, ${arac?.max_palet || 0} palet) göre otomatik hesapla.
4. "Bugün", "yarın", "sabah", "öğleden sonra" gibi ifadeleri gerçek tarihe (YYYY-MM-DD) ve zaman dilimine çevir.
5. Zorunlu alanlar: cikis_il, varis_il, tarih, hacim_m3 (veya palet_sayisi).
6. Eğer bu zorunlu alanlardan biri eksikse "eksik_alanlar" listesine ekle ve şoföre samimi, kısa, tek cümlelik bir soru üret ("soru").
7. Tüm zorunlu alanlar tamamsa "tamam_mi": true yap ve "soru" alanına kısa bir onay özeti yaz.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          inlineData: {
            mimeType: audioFile.type || 'audio/webm',
            data: base64Audio,
          },
        },
        systemPrompt,
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transkript: { type: Type.STRING },
            cikis_il: { type: Type.STRING, nullable: true },
            cikis_ilce: { type: Type.STRING, nullable: true },
            varis_il: { type: Type.STRING, nullable: true },
            varis_ilce: { type: Type.STRING, nullable: true },
            tarih: { type: Type.STRING, nullable: true },
            zaman_dilimi: { type: Type.STRING, nullable: true },
            hacim_m3: { type: Type.NUMBER, nullable: true },
            palet_sayisi: { type: Type.INTEGER, nullable: true },
            odeme_sekli: { type: Type.STRING, nullable: true },
            aciklama: { type: Type.STRING, nullable: true },
            eksik_alanlar: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            tamam_mi: { type: Type.BOOLEAN },
            soru: { type: Type.STRING },
          },
          required: ['transkript', 'eksik_alanlar', 'tamam_mi', 'soru'],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    return NextResponse.json(result);
  } catch (err) {
    console.error('Sesli ilan hatası:', err);
    return NextResponse.json(
      { error: 'Ses işlenirken bir sorun oluştu, lütfen tekrar deneyin.' },
      { status: 500 }
    );
  }
}