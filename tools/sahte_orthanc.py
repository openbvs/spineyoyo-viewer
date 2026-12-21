#!/usr/bin/env python3
"""Sahte Orthanc — yalnız SENTETİK demo verisini DICOMweb (QIDO-RS / WADO-RS) olarak sunar.
Amaç: viewer'ın Orthanc modunu hasta verisi olmadan A2'de uçtan uca denemek.
Kullanım: .venv/bin/python -I tools/sahte_orthanc.py demo-veri 8042
Hasta verisiyle KULLANILMAZ; gerçek Orthanc B1'dedir."""
import sys, os, json, re
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse
import pydicom

kok = sys.argv[1] if len(sys.argv) > 1 else 'demo-veri'
port = int(sys.argv[2]) if len(sys.argv) > 2 else 8042
ornekler = {}  # sop -> (yol, study, series)
for d, _, fs in os.walk(kok):
    for f in fs:
        if f.endswith('.dcm'):
            p = os.path.join(d, f); ds = pydicom.dcmread(p, stop_before_pixels=True)
            ornekler[ds.SOPInstanceUID] = (p, ds.StudyInstanceUID, ds.SeriesInstanceUID)

def oku(sop, piksel=False): return pydicom.dcmread(ornekler[sop][0], stop_before_pixels=not piksel)
def js(ds, taban=''):
    def bulk(el): return taban
    return ds.to_json_dict(bulk_data_threshold=1, bulk_data_element_handler=bulk)
def ilk(filt): return next(s for s, v in ornekler.items() if filt(v))

ALANLAR_STUDY = ['StudyInstanceUID','StudyDate','StudyTime','StudyDescription','PatientName','PatientID','AccessionNumber','StudyID']
ALANLAR_SERIES = ['SeriesInstanceUID','SeriesNumber','SeriesDescription','Modality']

def alt(ds, adlar):
    d = pydicom.Dataset()
    for a in adlar:
        if a in ds: setattr(d, a, getattr(ds, a))
    return d

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def gonder(self, kod, govde, tur='application/dicom+json'):
        if isinstance(govde, (dict, list)): govde = json.dumps(govde).encode()
        self.send_response(kod); self.send_header('Content-Type', tur); self.send_header('Content-Length', str(len(govde))); self.end_headers(); self.wfile.write(govde)
    def do_GET(self):
        y = urlparse(self.path).path
        m = re.fullmatch(r'/dicom-web/studies', y)
        if m:
            out = []
            for st in sorted({v[1] for v in ornekler.values()}):
                s = ilk(lambda v: v[1] == st); ds = alt(oku(s), ALANLAR_STUDY)
                ds.ModalitiesInStudy = sorted({oku(k).Modality for k, v in ornekler.items() if v[1] == st})
                ds.NumberOfStudyRelatedInstances = sum(1 for v in ornekler.values() if v[1] == st)
                out.append(ds.to_json_dict())
            return self.gonder(200, out)
        m = re.fullmatch(r'/dicom-web/studies/([\d.]+)/series', y)
        if m:
            out = []
            for se in sorted({v[2] for v in ornekler.values() if v[1] == m[1]}):
                ds = alt(oku(ilk(lambda v: v[2] == se)), ALANLAR_SERIES)
                ds.NumberOfSeriesRelatedInstances = sum(1 for v in ornekler.values() if v[2] == se); out.append(ds.to_json_dict())
            return self.gonder(200, out)
        m = re.fullmatch(r'/dicom-web/studies/([\d.]+)/series/([\d.]+)/metadata', y)
        if m:
            out = []
            for sop, v in ornekler.items():
                if v[2] == m[2]:
                    taban = f'http://{self.headers["Host"]}/dicom-web/studies/{m[1]}/series/{m[2]}/instances/{sop}'
                    out.append(js(oku(sop), taban))
            return self.gonder(200, out)
        m = re.fullmatch(r'/dicom-web/studies/[\d.]+/series/[\d.]+/instances/([\d.]+)/frames/([\d,]+)', y)
        if m and m[1] in ornekler:
            ds = oku(m[1], True); n = int(getattr(ds, 'NumberOfFrames', 1) or 1); veri = ds.PixelData; boy = len(veri) // n
            sinir = b'sahteorthancsinir'; parca = b''
            for fr in m[2].split(','):
                i = int(fr) - 1
                parca += b'--' + sinir + b'\r\nContent-Type: application/octet-stream\r\n\r\n' + veri[i*boy:(i+1)*boy] + b'\r\n'
            parca += b'--' + sinir + b'--'
            return self.gonder(200, parca, f'multipart/related; type="application/octet-stream"; boundary={sinir.decode()}')
        self.gonder(404, {'hata': y})

print(f'Sahte Orthanc (sentetik): http://127.0.0.1:{port}/dicom-web · {len(ornekler)} örnek', flush=True)
ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
