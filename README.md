<p align="center"><img src="marka/simge.svg" alt="SpineYOYO Viewer" width="96"></p>

# SpineYOYO Viewer

A full DICOM viewer that runs in the browser. Open CT, MR, X-ray, ultrasound or a radiology CD, measure, and export — **the images never leave your computer.**

**Live:** https://viewer.spineyoyo.com · **Part of:** [openbvs](https://github.com/openbvs) · **License:** MIT

> For education, research and measurement. **Not for diagnosis.**

## What it does

- Opens files, folders, ZIP archives and radiology CDs (DICOMDIR) locally
- Study list, MPR, 3D (bone preset, rotate), MIP
- Measurements, including Cobb angle on X-ray
- Export: measurements as CSV, de-identified ZIP (new UIDs), series as MP4
- Works offline as a PWA; touch and pen support
- Turkish and English interface
- Desktop build (Tauri v2) in progress

## Built on

[OHIF Viewer 3.14](https://github.com/OHIF/Viewers) and [Cornerstone3D](https://github.com/cornerstonejs/cornerstone3D), both MIT. Full list in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

## Run locally

```bash
node scripts/hazirla.mjs            # unpack OHIF from vendor/, apply branding + Turkish patches → app/web
node scripts/serve.mjs 3109         # http://localhost:3109
python3 scripts/uret_sentetik.py    # optional: synthetic demo studies (no patient data)
```

Full site build (Next.js shell + viewer):

```bash
node scripts/hazirla.mjs && node scripts/next-hazirla.mjs && node scripts/yayin-hazirla.mjs
```

## Privacy

Images are read by your browser and stay there. Nothing is uploaded. The optional feedback box sends only the text you type.

## About this repository

This is the public mirror of SpineYOYO Viewer, kept in step with our working repository. Issues and pull requests are welcome here.

Security reports: see [SECURITY.md](https://github.com/openbvs/.github/blob/main/SECURITY.md).

---

from openbvs · BVS Doctors Ltd · London
