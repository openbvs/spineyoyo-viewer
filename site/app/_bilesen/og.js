// Bağlantı önizlemesi (WhatsApp, Telegram, X…): Open Graph + Twitter. Görseller kök alan adında statik dosya (D12197).
const AD = 'https://viewer.spineyoyo.com';
const ACIKLAMA = 'Omurga filmini tarayıcıda açın, ölçün. Röntgen, BT ve MR; Cobb, açı ve uzunluk. Kayıt yok, kurulum yok; görüntü bilgisayarınızdan çıkmaz. Tanı için değildir.';
export function onizleme(yol, baslik, aciklama = ACIKLAMA) {
  const gorsel = { url: AD + '/marka/og-viewer-tr.png', width: 1200, height: 630, alt: 'SpineYOYO Viewer: omurga filmini tarayıcıda açın, ölçün' };
  return {
    metadataBase: new URL(AD),
    title: baslik, description: aciklama,
    alternates: { canonical: AD + yol },
    openGraph: { type: 'website', url: AD + yol, siteName: 'SpineYOYO Viewer', title: baslik, description: aciklama, locale: 'tr_TR', alternateLocale: ['en_US'], images: [gorsel] },
    twitter: { card: 'summary_large_image', title: baslik, description: aciklama, images: [gorsel.url] },
    icons: { icon: [{ url: '/marka/favicon.ico', sizes: 'any' }, { url: '/marka/simge.svg', type: 'image/svg+xml' }], apple: '/marka/simgeler/apple-touch-180.png' },
  };
}
