# Kimliksizleştirilmiş ZIP'i denetler: kimlik alanları boş mu, özel etiket kaldı mı, UID'ler yenilendi mi, görüntü piksel verisi aynı mı.
import sys, zipfile, io, pathlib, pydicom, hashlib
z, girdi = zipfile.ZipFile(sys.argv[1]), pathlib.Path(sys.argv[2])
orj = {}
for f in girdi.glob('*.dcm'):
    d = pydicom.dcmread(f); orj[int(d.InstanceNumber)] = d
sorun, uidler, n = [], set(), 0
ARA = ['SAHTE', '12345', '19800101', 'Sentetik Deneme', 'DR^SAHTE', 'ACC-SAHTE', 'GIZLI']
for ad in z.namelist():
    ham = z.read(ad); d = pydicom.dcmread(io.BytesIO(ham)); n += 1; o = orj[int(d.InstanceNumber)]
    for s in ARA:
        if s.encode() in ham: sorun.append(f'{ad}: "{s}" duruyor')
    if any(t.is_private for t in d.iterall()): sorun.append(f'{ad}: özel etiket var')
    for k in ['StudyInstanceUID', 'SeriesInstanceUID', 'SOPInstanceUID', 'FrameOfReferenceUID']:
        if getattr(d, k, None) == getattr(o, k, None): sorun.append(f'{ad}: {k} değişmemiş')
    if d.file_meta.MediaStorageSOPInstanceUID != d.SOPInstanceUID: sorun.append(f'{ad}: meta SOP UID uyuşmuyor')
    if hashlib.md5(d.PixelData).digest() != hashlib.md5(o.PixelData).digest(): sorun.append(f'{ad}: piksel verisi değişmiş')
    uidler.add((d.StudyInstanceUID, d.SeriesInstanceUID))
print('dosya', n, '| tetkik/seri UID çifti', len(uidler), '| PatientName', d.PatientName, '| PatientID', d.PatientID,
      '| PatientIdentityRemoved', d.get('PatientIdentityRemoved'), '| StudyDate', d.StudyDate, '| PixelSpacing', list(d.PixelSpacing))
print('SORUN YOK' if not sorun else '\n'.join(sorun[:15]))
