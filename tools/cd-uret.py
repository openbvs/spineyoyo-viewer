# SENTETİK radyoloji CD'si üretir (gerçek hasta verisi değil): DICOMDIR + uzantısız görüntüler (PT/ST/SE/IM düzeni)
# + CD'lerdeki görüntüleme programı gibi DICOM olmayan dosyalar. Kullanım: python cd-uret.py <demo-veri> <çıktı klasörü>
import sys, os, pathlib, pydicom
from pydicom.fileset import FileSet
kaynak, hedef = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); hedef.mkdir(parents=True, exist_ok=True)
fs = FileSet(); n = 0
for alt in ['BT/20240110', 'MR']:
    for f in sorted((kaynak / alt).rglob('*.dcm')): fs.add(pydicom.dcmread(f)); n += 1
fs.write(hedef)
v = hedef / 'Viewer'; (v / 'lib').mkdir(parents=True, exist_ok=True)
(v / 'CDViewer.exe').write_bytes(os.urandom(2_000_000)); (v / 'lib' / 'render.dll').write_bytes(os.urandom(800_000))
(v / 'index.htm').write_text('<html>' + 'x' * 5000 + '</html>'); (hedef / 'AUTORUN.INF').write_text('[autorun]\nopen=Viewer\\CDViewer.exe\n' + ';' * 2000)
(hedef / 'Rapor.pdf').write_bytes(b'%PDF-1.4\n' + os.urandom(50_000)); (hedef / 'logo.jpg').write_bytes(b'\xff\xd8\xff' + os.urandom(30_000))
(hedef / 'README').write_text('Bu CD sentetik deneme icindir.\n' * 100)
toplam = sum(1 for _ in hedef.rglob('*') if _.is_file())
print(f'{n} görüntü · toplam {toplam} dosya (DICOMDIR + 7 program/rapor dosyası)')
