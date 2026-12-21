import { onizleme } from './_bilesen/og';
export const metadata = onizleme('/', 'SpineYOYO Viewer · omurga filmini tarayıcıda açın, ölçün');
export const viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false, themeColor: '#0E1216' };

export default function KokSablon({ children }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
