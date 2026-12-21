# Kimliksizleştirme denemesi için SENTETİK BT'nin kopyasına sahte kimlik bilgileri ekler (gerçek hasta verisi değil).
import sys, pathlib, pydicom
kaynak, hedef = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); hedef.mkdir(parents=True, exist_ok=True); n = 0
for f in sorted(kaynak.rglob('*.dcm')):
    d = pydicom.dcmread(f)
    if d.Modality != 'CT' or 'ilk' not in str(d.get('StudyDescription', '')): continue
    d.PatientName = 'DENEME^SAHTE KISI'; d.PatientID = 'SAHTE-12345'; d.PatientBirthDate = '19800101'
    d.InstitutionName = 'Sentetik Deneme Hastanesi'; d.ReferringPhysicianName = 'DR^SAHTE'; d.AccessionNumber = 'ACC-SAHTE'
    blok = d.private_block(0x0009, 'SYV TEST', create=True); blok.add_new(0x01, 'LO', 'GIZLI-OZEL-ETIKET')
    d.save_as(hedef / f.name); n += 1
print(n, 'dosya')
