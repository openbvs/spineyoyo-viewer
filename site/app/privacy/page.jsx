import { onizleme } from '../_bilesen/og';
import BilgiSayfasi from '../_bilesen/BilgiSayfasi';
export const metadata = onizleme('/privacy', 'Gizlilik · SpineYOYO Viewer');
const icerik = {
  tr: { baslik: 'Gizlilik', bolumler: [
    { baslik: 'Görüntüleriniz', metin: ['Seçtiğiniz dosyalar yalnız tarayıcınızın belleğinde açılır. Hiçbir görüntü ya da hasta bilgisi sunucuya gönderilmez, kaydedilmez.', 'Sekmeyi kapattığınızda ya da sayfayı yenilediğinizde filmler bellekten çıkar.'] },
    { baslik: 'Tarayıcıda saklananlar', metin: ['Tarayıcıda yalnız dil seçiminiz (bir dil çerezi dahil), görüntüleyicinin ayarları ve internetsiz açılabilmesi için uygulamanın kendi dosyaları saklanır. İzleme ya da reklam çerezi kullanılmaz.'] },
    { id: 'geri-bildirim', baslik: 'Beğeni ve görüş', metin: ['Giriş ekranındaki Beğendim düğmesine ya da görüş kutusuna yazdığınızda yalnız şunlar kaydedilir: puanınız, yorumunuz, dil seçiminiz, tarayıcınıza verilen rastgele bir numara (bir kez beğenilsin diye) ve tarayıcı türü. Görüntü ya da hasta bilgisi gönderilmez.', 'Kayıtlar Supabase\u2019in Frankfurt\u2019taki (AB) sunucularında tutulur. Yorumda e-posta ya da telefon numarası geçerse herkese görünen kopyada gizlenir. Yorumlar yalnız onaylandıktan sonra bu sitede görünür.', 'E-posta adresiniz yalnız \u201cYenilikleri e-postayla haber verin\u201d kutusunu işaretlerseniz kaydedilir ve yalnız SpineYOYO Viewer yeniliklerini bildirmek için kullanılır; başkasıyla paylaşılmaz. Listeden çıkmak ya da kaydınızın silinmesini istemek için info@spineyoyo.com adresine yazın.'] },
    { baslik: 'Dışa aktarma', metin: ['Dışa aktardığınız CSV, video ya da zip dosyası doğrudan bilgisayarınıza iner. Kimliksizleştirilmiş zip, hasta kimlik alanlarını değiştirir; paylaşmadan önce yine de kontrol edin.'] },
    { id: 'veri-sorumlusu', baslik: 'Veri sorumlusu', metin: ['Veri sorumlusu BVS Doctors LTD\u2019dir (Birleşik Krallık, şirket no. 16987192). Haklarınız, başvuru yolları ve tam aydınlatma metni: spineyoyo.com/gizlilik'] },
  ] },
  en: { baslik: 'Privacy', bolumler: [
    { baslik: 'Your images', metin: ['The files you select open only in your browser\u2019s memory. No image or patient data is sent to or stored on a server.', 'Closing the tab or reloading the page removes the films from memory.'] },
    { baslik: 'Stored in your browser', metin: ['Only your language choice (including one language cookie), the viewer\u2019s settings and the app\u2019s own files, so it can open offline. No tracking or advertising cookies are used.'] },
    { id: 'geri-bildirim', baslik: 'Likes and feedback', metin: ['When you press I like it or send feedback from the start screen, only this is stored: your rating, your comment, your language, a random number given to your browser (so a like counts once) and the browser type. No image or patient data is sent.', 'Records are kept on Supabase servers in Frankfurt (EU). If a comment contains an email address or phone number, it is hidden in the public copy. Comments appear on this site only after approval.', 'Your email address is stored only if you tick \u201cEmail me when there is something new\u201d, and it is used only to tell you about SpineYOYO Viewer updates; it is not shared. To unsubscribe or ask for your record to be deleted, write to info@spineyoyo.com.'] },
    { baslik: 'Exporting', metin: ['CSV, video and zip exports are saved directly to your computer. The anonymised zip replaces patient identity fields; still check before sharing.'] },
    { id: 'veri-sorumlusu', baslik: 'Data controller', metin: ['The data controller is BVS Doctors LTD (United Kingdom, company no. 16987192). Your rights, how to complain and the full privacy notice: spineyoyo.com/en/privacy'] },
  ] },
};
export default function Sayfa() { return <BilgiSayfasi icerik={icerik} />; }
