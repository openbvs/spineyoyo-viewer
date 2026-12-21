// SpineYOYO Viewer — Next.js kabuğu. Statik çıktı (site/out); OHIF görüntüleyicisi ana sayfaya (index.html)
// ../scripts/next-hazirla.mjs tarafından yerleştirilir. Hakkında, Yardım, Gizlilik gerçek Next.js sayfalarıdır.
import path from 'node:path'; import { fileURLToPath } from 'node:url';
export default {
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  poweredByHeader: false,
  reactStrictMode: true,
};
