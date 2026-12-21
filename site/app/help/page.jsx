import { onizleme } from '../_bilesen/og';
import BilgiSayfasi from '../_bilesen/BilgiSayfasi';
export const metadata = onizleme('/help', 'Yardım · SpineYOYO Viewer');
const icerik = {
  tr: { baslik: 'Yardım', bolumler: [
    { baslik: 'Film açmak', metin: ['Ana girişte dört büyük kareden birine basın: Dosya, Klasör, Zip ya da CD. Dosyayı ekranın herhangi bir yerine sürükleyip bırakmak da olur; zip dosyaları açmadan okunur.'] },
    { baslik: 'Film eklemek', metin: ['Tetkik listesinde + Film ekle düğmesine basın ya da dosyayı listenin üstüne bırakın. Açık filmler yerinde kalır.'] },
    { baslik: 'Adresler', metin: ['/ ana giriş · /studies tetkik listesi · /viewer görüntüleyici. Sayfa yenilenirse filmler kapanır, ana giriş açılır; filmleri yeniden seçin.'] },
    { baslik: 'Ölçümü silmek', metin: ['Ölçüm yapınca görüntünün altında Sil ve Tümünü sil düğmeleri çıkar. Sil seçili ölçümü, seçim yoksa son ölçümü siler; telefonda dokunmak yeter. Klavyede Delete ya da Backspace; geri almak için ⌘Z (Mac) ya da Ctrl+Z.'] },
    { baslik: 'Klavye kısayolları', metin: ['P: etkin görüntüde oynat / durdur (BT ve MR gibi çok kesitli serilerde). Shift basılı tutun: görüntünün sol üstünde hasta bilgisi görünür, bırakınca kaybolur; bu yüzden ekran görüntüsünde ve videoda hasta adı çıkmaz. Delete ya da Backspace: seçili ölçümü siler. ⌘Z / Ctrl+Z geri alır, ⌘⇧Z / Ctrl+Y yineler. Telefon ve tablette görüntünün sol altında Oynat / durdur ve Hasta bilgisi düğmeleri vardır.'] },
    { baslik: 'Çalışırken sayfa korunur', metin: ['Film açıkken sekmeyi kapatmak, sayfayı yenilemek ya da başka siteye gitmek istediğinizde tarayıcı onay sorar; iletinin metnini tarayıcı belirler. Ana Sayfa, Hakkında, Yardım ve Gizlilik bu sırada yeni sekmede açılır, ölçümleriniz yerinde kalır.'] },
    { baslik: 'İnternetsiz kullanım', metin: ['Uygulama bir kez açıldıktan sonra internet olmadan da açılır.'] },
  ] },
  en: { baslik: 'Help', bolumler: [
    { baslik: 'Opening films', metin: ['On the start screen press one of the four large squares: File, Folder, Zip or CD. You can also drag the files anywhere onto the screen; zip files are read without unpacking.'] },
    { baslik: 'Adding films', metin: ['On the study list press + Add films, or drop the files onto the list. Films already open stay.'] },
    { baslik: 'Addresses', metin: ['/ start · /studies study list · /viewer viewer. Reloading the page closes the films and opens the start screen; select them again.'] },
    { baslik: 'Deleting measurements', metin: ['After you measure, Delete and Delete all buttons appear below the image. Delete removes the selected measurement, or the last one if none is selected; on a phone just tap. On a keyboard use Delete or Backspace; undo with ⌘Z (Mac) or Ctrl+Z.'] },
    { baslik: 'Keyboard shortcuts', metin: ['P: play / pause the active image (multi-slice series such as CT and MR). Hold Shift: patient info appears at the top left of the image and disappears when you let go, so the patient name is not in screenshots or videos. Delete or Backspace: delete the selected measurement. ⌘Z / Ctrl+Z undo, ⌘⇧Z / Ctrl+Y redo. On phones and tablets, Play / pause and Patient info buttons sit at the bottom left of the image.'] },
    { baslik: 'Your work is protected', metin: ['While images are open, closing the tab, reloading or leaving the site asks for confirmation; the browser decides the wording. Home, About, Help and Privacy then open in a new tab, so your measurements stay.'] },
    { baslik: 'Offline use', metin: ['Once opened, the app also opens without an internet connection.'] },
  ] },
};
export default function Sayfa() { return <BilgiSayfasi icerik={icerik} />; }
