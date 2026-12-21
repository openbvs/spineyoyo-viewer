import { onizleme } from '../_bilesen/og';
import BilgiSayfasi from '../_bilesen/BilgiSayfasi';
export const metadata = onizleme('/about', 'Hakkında · SpineYOYO Viewer');
const icerik = {
  tr: { baslik: 'SpineYOYO Viewer hakkında', bolumler: [
    { baslik: 'Ne yapar', metin: ['Bilgisayarınızdaki DICOM görüntülerini tarayıcıda açar: tek dosya, klasör, zip ya da CD. Röntgen, BT ve MR serilerini gösterir; açı, uzunluk ve Cobb açısı ölçülebilir.', 'Ölçümler CSV olarak, seri video olarak, görüntüler kimliksizleştirilmiş zip olarak dışa aktarılabilir.'] },
    { baslik: 'Kim yaptı', metin: ['SpineYOYO ailesinin ücretsiz görüntüleyicisidir: iNeurosurgery › 3D Neurosurgery › SpineCoS › SpineYOYO. Açık kaynak OHIF Viewer üzerine kuruludur.'] },
    { baslik: 'Sınırlar', metin: ['Tanı için değildir. Eğitim, araştırma ve ölçüm içindir. Klinik karar için onaylı bir tıbbi görüntüleme sistemi kullanın.'] },
  ] },
  en: { baslik: 'About SpineYOYO Viewer', bolumler: [
    { baslik: 'What it does', metin: ['Opens DICOM images from your computer in the browser: a single file, a folder, a zip or a CD. Shows X-ray, CT and MR series; angles, lengths and the Cobb angle can be measured.', 'Measurements can be exported as CSV, a series as video, and images as an anonymised zip.'] },
    { baslik: 'Who made it', metin: ['The free viewer of the SpineYOYO family: iNeurosurgery › 3D Neurosurgery › SpineCoS › SpineYOYO. Built on the open-source OHIF Viewer.'] },
    { baslik: 'Limits', metin: ['Not for diagnosis. For education, research and measurement. Use an approved medical imaging system for clinical decisions.'] },
  ] },
};
export default function Sayfa() { return <BilgiSayfasi icerik={icerik} />; }
