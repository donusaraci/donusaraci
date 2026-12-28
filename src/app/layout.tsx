import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DönüşAracı — Dönüş Aracı ve Yük Havuzu',
  description: 'Dönüşte boş kalma, yükte fazla ödeme.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-[#F8FAFC] text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
