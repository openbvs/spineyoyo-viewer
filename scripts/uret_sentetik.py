#!/usr/bin/env python3
"""Sentetik (kendi ürettiğimiz) DICOM fantomları — hasta verisi YOK, lisans sorunu YOK.
BT (iki zaman noktası: seri karşılaştırma), MR, röntgen (DX, AP omurga + Cobb eğriliği), US (çok kareli).
Kullanım: python3 -I scripts/uret_sentetik.py demo-veri"""
import sys, os, datetime, numpy as np, pydicom
from pydicom.dataset import Dataset, FileMetaDataset
from pydicom.uid import ExplicitVRLittleEndian, generate_uid, SecondaryCaptureImageStorage

out = sys.argv[1] if len(sys.argv) > 1 else 'demo-veri'
rng = np.random.default_rng(42)
SOP = {'CT':'1.2.840.10008.5.1.4.1.1.2','MR':'1.2.840.10008.5.1.4.1.1.4','DX':'1.2.840.10008.5.1.4.1.1.1.1','US':'1.2.840.10008.5.1.4.1.1.6.1'}
ROOT = '1.2.826.0.1.3680043.8.498.'  # pydicom örnek kökü; sentetik veri için yeterli

def base(mod, study_uid, series_uid, sop_uid, pid, study_date, series_desc, series_no, study_desc):
    fm = FileMetaDataset(); fm.MediaStorageSOPClassUID = SOP[mod]; fm.MediaStorageSOPInstanceUID = sop_uid
    fm.TransferSyntaxUID = ExplicitVRLittleEndian; fm.ImplementationClassUID = ROOT + '1'
    ds = Dataset(); ds.file_meta = fm; ds.is_little_endian = True; ds.is_implicit_VR = False
    ds.SOPClassUID = SOP[mod]; ds.SOPInstanceUID = sop_uid; ds.StudyInstanceUID = study_uid; ds.SeriesInstanceUID = series_uid
    ds.PatientName = 'SENTETIK^FANTOM'; ds.PatientID = pid; ds.PatientBirthDate = ''; ds.PatientSex = 'O'
    ds.StudyDate = study_date; ds.StudyTime = '120000'; ds.ContentDate = study_date; ds.AccessionNumber = 'SYN'+pid[-3:]
    ds.StudyDescription = study_desc; ds.SeriesDescription = series_desc; ds.SeriesNumber = series_no
    ds.Modality = mod; ds.Manufacturer = 'SpineYOYO-Sentetik'; ds.StudyID = '1'
    ds.PatientIdentityRemoved = 'YES'; ds.DeidentificationMethod = 'Sentetik veri - gercek hasta yok'
    return ds

def pixels(ds, arr, signed=False, bits=16, photometric='MONOCHROME2'):
    ds.SamplesPerPixel = 1; ds.PhotometricInterpretation = photometric
    ds.Rows, ds.Columns = arr.shape[-2:]
    ds.BitsAllocated = bits; ds.BitsStored = bits; ds.HighBit = bits-1; ds.PixelRepresentation = 1 if signed else 0
    ds.PixelData = arr.astype('<i2' if signed else ('<u2' if bits == 16 else 'u1')).tobytes()
    ds['PixelData'].VR = 'OW' if bits == 16 else 'OB'

def save(ds, path):
    os.makedirs(os.path.dirname(path), exist_ok=True); ds.save_as(path, write_like_original=False)

def spine_centerline(z, n, amp, phase=0.0):
    # z: 0..1 (kranial->kaudal); yan eğrilik (koronal, x) ve sagital kifoz/lordoz (y)
    x = amp * np.sin(2*np.pi*(z*1.0 + phase)) * (1-0.3*z)
    y = 14*np.sin(2*np.pi*z*1.0 + 0.8) + 0
    return x, y

# ---------------- BT hacmi ----------------
def ct_volume(amp, phase):
    N, S = 256, 80  # N x N, S kesit; piksel 1.2 mm, kesit 2.5 mm -> 200 mm
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); xx -= N/2; yy -= N/2
    vol = np.full((S, N, N), -1000, np.float32)
    for k in range(S):
        z = k/(S-1); cx, cy = spine_centerline(z, N, 10, phase); cy = cy*0.3
        body = ((xx/95)**2 + ((yy+8)/70)**2) < 1
        sl = np.full((N, N), -1000, np.float32); sl[body] = 40   # yumusak doku
        for sx in (-45, 45):  # akciger/hava
            lung = (((xx-sx)/32)**2 + ((yy+18)/38)**2) < 1
            sl[lung & body] = -820
        # omurga: gövde (kortikal halka + trabeküler), disk periyodu
        per = 12
        in_disc = (k % per) in (0, 1, 2)
        vb = (((xx-cx)/20)**2 + ((yy-(32+cy))/16)**2) < 1
        sl[vb] = 90 if in_disc else 320
        if not in_disc:
            ring = vb & ~((((xx-cx)/17)**2 + ((yy-(32+cy))/13)**2) < 1); sl[ring] = 750
        canal = (((xx-cx)/9)**2 + ((yy-(52+cy))/7)**2) < 1; sl[canal] = 30
        arch = ((((xx-cx)/18)**2 + ((yy-(55+cy))/13)**2) < 1) & ~canal; sl[arch] = 520
        spin = (((xx-cx)/4)**2 + ((yy-(75+cy))/9)**2) < 1; sl[spin] = 560
        vol[k] = sl
    vol += rng.normal(0, 6, vol.shape).astype(np.float32)
    return np.clip(vol, -1024, 3000).astype(np.int16), 1.2, 2.5

def write_ct(study_uid, pid, date, desc, amp, phase):
    vol, ps, st = ct_volume(amp, phase); suid = generate_uid(prefix=ROOT)
    for k in range(vol.shape[0]):
        ds = base('CT', study_uid, suid, generate_uid(prefix=ROOT), pid, date, 'Axial 2.5mm sentetik', 1, desc)
        ds.PixelSpacing = [ps, ps]; ds.SliceThickness = st; ds.SpacingBetweenSlices = st
        ds.ImagePositionPatient = [-ps*vol.shape[2]/2, -ps*vol.shape[1]/2, k*st]; ds.ImageOrientationPatient = [1,0,0,0,1,0]
        ds.SliceLocation = k*st; ds.InstanceNumber = k+1; ds.FrameOfReferenceUID = FOR_CT
        ds.RescaleIntercept = -1024; ds.RescaleSlope = 1; ds.RescaleType = 'HU'
        ds.WindowCenter = [40, 400]; ds.WindowWidth = [400, 1800]; ds.KVP = '120'
        pixels(ds, (vol[k].astype(np.int32)+1024), signed=False)
        save(ds, f'{out}/BT/{date}/IM{k+1:04d}.dcm')

# ---------------- MR ----------------
def write_mr(study_uid, pid, date):
    N, S = 192, 40; ps, st = 1.5, 3.0
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); xx -= N/2; yy -= N/2; suid = generate_uid(prefix=ROOT)
    for k in range(S):
        sl = np.zeros((N, N), np.float32)
        body = ((xx/80)**2 + ((yy)/62)**2) < 1; sl[body] = 380
        brain = (((xx)/52)**2 + ((yy+4)/44)**2) < 1; sl[brain] = 620 + 60*np.sin(k/6)
        csf = (((xx)/20)**2 + ((yy+4)/16)**2) < 1; sl[csf] = 1500 - 25*abs(k-S/2)
        sl += rng.normal(0, 18, sl.shape)
        ds = base('MR', study_uid, suid, generate_uid(prefix=ROOT), pid, date, 'T2 sentetik', 2, 'MR sentetik')
        ds.PixelSpacing = [ps, ps]; ds.SliceThickness = st; ds.SpacingBetweenSlices = st
        ds.ImagePositionPatient = [-ps*N/2, -ps*N/2, k*st]; ds.ImageOrientationPatient = [1,0,0,0,1,0]
        ds.SliceLocation = k*st; ds.InstanceNumber = k+1; ds.FrameOfReferenceUID = FOR_MR
        ds.RepetitionTime = '4000'; ds.EchoTime = '100'; ds.MagneticFieldStrength = '1.5'
        ds.WindowCenter = 800; ds.WindowWidth = 1800
        pixels(ds, np.clip(sl, 0, 4095))
        save(ds, f'{out}/MR/IM{k+1:04d}.dcm')

# ---------------- Röntgen (DX), AP omurga ----------------
def write_dx(study_uid, pid, date, amp=0.0, name=None):
    # Seri adı gerçek Cobb'u taşır (en eğik iki uç plak arası); eski '~28 derece' etiketi yanlıştı (gerçek 10,4°)
    H, W = 1200, 480; ps = 0.35  # mm
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    img = np.full((H, W), 600, np.float32)           # film zemini (soğurma düşük)
    body = np.abs(xx-W/2) < 190; img[body] = 1500    # yumuşak doku
    n = 17; rows = np.linspace(110, H-130, n)
    centers = []
    for i, r in enumerate(rows):
        z = i/(n-1); cx = W/2 + amp*np.sin(2*np.pi*(z-0.1)*1.0)*(1-0.2*z)*60
        tilt = amp*np.cos(2*np.pi*(z-0.1))*0.10*(1-0.2*z)  # endplate eğimi (rad)
        centers.append((cx, r, tilt))
        h = 36; w = 46 + 8*z
        u = (xx-cx); v = (yy-r) - tilt*u*1.0
        vb = (np.abs(u) < w) & (np.abs(v) < h/2+ 12*0)  # gövde
        img[vb] = 3300
        # pedikül gölgeleri
        for s in (-1, 1):
            ped = ((u - s*(w*0.55))**2/36 + (v)**2/60) < 1; img[ped & vb] = 3700
        disc = (np.abs(u) < w) & (np.abs(v - (h/2+9)) < 5); img[disc] = 2000
    rib_mask = np.zeros_like(img)
    for i in range(0, 9):
        r = rows[i]; cx = centers[i][0]
        for s in (-1, 1):
            t = np.linspace(0, 1, 120); rx = cx + s*(60 + 150*t); ry = r - 10 + 60*t**1.6
            for a, b in zip(rx.astype(int), ry.astype(int)):
                if 0 <= a < W and 0 <= b < H: img[max(b-4,0):b+4, max(a-3,0):a+3] = np.maximum(img[max(b-4,0):b+4, max(a-3,0):a+3], 2800)
    img += rng.normal(0, 40, img.shape)
    # pelvis/sakrum tabanı
    img[H-110:H-40, 90:W-90] = np.maximum(img[H-110:H-40, 90:W-90], 3000)
    tl = [t for _, _, t in centers]; cobb = np.degrees(np.arctan(max(tl)) - np.arctan(min(tl)))
    if name is None: name = f'AP omurga sentetik (Cobb {cobb:.1f} derece)'
    ds = base('DX', study_uid, generate_uid(prefix=ROOT), generate_uid(prefix=ROOT), pid, date, name, 3, 'Rontgen sentetik')
    ds.ImagerPixelSpacing = [ps, ps]; ds.PixelSpacing = [ps, ps]; ds.PresentationIntentType = 'FOR PRESENTATION'
    ds.ViewPosition = 'AP'; ds.BodyPartExamined = 'SPINE'; ds.InstanceNumber = 1
    ds.WindowCenter = 2000; ds.WindowWidth = 3600
    pixels(ds, np.clip(img, 0, 4095)); save(ds, f'{out}/Rontgen/DX_AP.dcm')
    return centers

# ---------------- US çok kareli ----------------
def write_us(study_uid, pid, date):
    F, H, W = 24, 360, 480
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    frames = np.zeros((F, H, W), np.uint8)
    cxm, cym = W/2, -40; r = np.hypot(xx-cxm, yy-cym); ang = np.degrees(np.arctan2(xx-cxm, yy-cym))
    sector = (r > 30) & (r < 430) & (np.abs(ang) < 42)
    for f in range(F):
        speckle = rng.gamma(2.0, 28, (H, W))
        cyst = np.exp(-(((xx-240)**2 + (yy-(180+8*np.sin(2*np.pi*f/F)))**2)/ (2*(38+4*np.sin(2*np.pi*f/F))**2)))
        img = speckle*(1-0.85*cyst) + 22*np.exp(-r/400)
        frames[f] = np.clip(img*sector, 0, 255).astype(np.uint8)
    ds = base('US', study_uid, generate_uid(prefix=ROOT), generate_uid(prefix=ROOT), pid, date, 'US cine sentetik', 4, 'US sentetik')
    ds.NumberOfFrames = F; ds.FrameTime = '40'; ds.CineRate = 25; ds.PixelSpacing = None
    ds.SequenceOfUltrasoundRegions = [Dataset()]
    reg = ds.SequenceOfUltrasoundRegions[0]; reg.RegionLocationMinX0 = 0; reg.RegionLocationMinY0 = 0
    reg.RegionLocationMaxX1 = W-1; reg.RegionLocationMaxY1 = H-1; reg.RegionSpatialFormat = 1; reg.RegionDataType = 1
    reg.RegionFlags = 0; reg.PhysicalUnitsXDirection = 3; reg.PhysicalUnitsYDirection = 3
    reg.PhysicalDeltaX = 0.0125; reg.PhysicalDeltaY = 0.0125
    del ds.PixelSpacing
    ds.InstanceNumber = 1; ds.SamplesPerPixel = 1; ds.PhotometricInterpretation = 'MONOCHROME2'
    ds.Rows, ds.Columns = H, W; ds.BitsAllocated = 8; ds.BitsStored = 8; ds.HighBit = 7; ds.PixelRepresentation = 0
    ds.PixelData = frames.tobytes(); ds['PixelData'].VR = 'OB'
    save(ds, f'{out}/US/US_cine.dcm')

if __name__ == '__main__':
    FOR_CT, FOR_MR = generate_uid(prefix=ROOT), generate_uid(prefix=ROOT)
    pid = 'SYN-0001'
    s1, s2 = generate_uid(prefix=ROOT), generate_uid(prefix=ROOT)
    write_ct(s1, pid, '20240110', 'BT sentetik - ilk', 1.0, 0.0)
    write_ct(s2, pid, '20240710', 'BT sentetik - kontrol', 1.4, 0.04)
    write_mr(generate_uid(prefix=ROOT), pid, '20240110')
    c = write_dx(generate_uid(prefix=ROOT), pid, '20240110', amp=1.0)
    write_us(generate_uid(prefix=ROOT), pid, '20240110')
    print('tamam ->', out, '| DX end-plate eğimleri (rad):', [round(t,3) for _,_,t in c][:17])
