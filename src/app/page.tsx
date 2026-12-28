import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#0F172A] text-[#F97316] flex items-center justify-center mx-auto mb-5 text-3xl font-extrabold">
          🚛
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">DönüşAracı</h1>
        <p className="text-sm text-slate-500 mt-2">
          Dönüşte boş kalma, yükte fazla ödeme.
        </p>
        <div className="mt-8 space-y-3">
          <Link
            href="/radar"
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#0F172A] text-white font-bold text-base shadow-md"
          >
            Canlı Radara Git
          </Link>
          <Link
            href="/ilan-ver"
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#F97316] text-white font-bold text-base shadow-md"
          >
            Hızlı İlan Ver
          </Link>
        </div>
      </div>
    </main>
  );
}
