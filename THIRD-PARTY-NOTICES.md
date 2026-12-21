# Third-party notices · Üçüncü taraf lisansları

SpineYOYO Viewer is released under the MIT License (see `LICENSE`). It bundles the following open-source components.
Measured 21 Dec 2026 from `vendor/ohif-app-3.14.0.tgz` and `npm view <package> license`.

| Component | License | MIT-compatible |
|---|---|---|
| OHIF Viewer 3.14.0 (@ohif/core, @ohif/ui-next, app) | MIT | yes |
| Cornerstone3D (@cornerstonejs/core, tools, dicom-image-loader) | MIT | yes |
| @cornerstonejs/codec-openjpeg, codec-openjph, codec-charls | MIT | yes |
| @cornerstonejs/codec-libjpeg-turbo-8bit | ISC | yes |
| dcmjs, dicom-parser, cornerstone-math | MIT | yes |
| @kitware/vtk.js | BSD-3-Clause | yes (keep notice) |
| itk-wasm | Apache-2.0 | yes (keep notice) |
| oidc-client, oidc-client-ts | Apache-2.0 | yes (keep notice) |
| React, react-dom, react-router, zustand, i18next, hammerjs, detect-gpu, core-js | MIT | yes |
| lucide-react | ISC | yes |
| ~~shepherd.js 15.3.0~~ | AGPL-3.0 | **no — removed** by `scripts/hazirla.mjs` (section 0); OHIF's onboarding tour is disabled |

Each component's own license text ships inside its package. OHIF's notice, which covers the bundled viewer code:

```
The MIT License (MIT)

Copyright (c) 2015 Open Health Imaging Foundation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
