# Archived Source Third-Party Notices

These notices apply to identified third-party code and dependencies retained under this `sources/` archive. They do not apply to the distributed WebExtension unless a component is later copied into `src/` and separately reviewed. The extension package carries its own notice file at the repository root.

## Simple YouTube Age Restriction Bypass — MIT

Applies to:
- `efem360 YouTube Yaş Sınırı Atlama.js`
- `efem360 YouTube Sekmeli Görünüm.js` (same JavaScript body as the Age Restriction Bypass source)

Upstream: https://github.com/zerodytrash/Simple-YouTube-Age-Restriction-Bypass

MIT License

Copyright (c) 2021 zerodytrash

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

## Weedout for YouTube / Slopout — MIT

Applies to `efem360 YouTube Yapay Zeka İçerik Filtresi.js`, which identifies itself as a Slopout fork of Weedout for YouTube.

Upstream: https://github.com/masteranza/weedout-for-youtube

MIT License

Copyright (c) 2026 Weedout contributors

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

## GM4 Polyfill — MIT

External `@require` dependency referenced by `sources/incoming/efem360 YouTube Kullanıcı Engelleyici.js`. The polyfill itself is not copied into this repository file or the WebExtension package; this notice records the referenced dependency.

Upstream: https://github.com/greasemonkey/gm4-polyfill

MIT License

Copyright (c) 2017 Anthony Lieuallen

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

## Return YouTube Dislike 3.2.2 — GPL-3.0

Applies to `sources/incoming/efem360 YouTube Beğenmeme Sayacı.js`, which contains code matching the Return YouTube Dislike 3.2.2 userscript lineage.

Upstream: https://github.com/Anarios/return-youtube-dislike

The complete GNU GPL version 3 license text is stored at [licenses/GPL-3.0.txt](licenses/GPL-3.0.txt). Preserve upstream copyright notices and identify modifications when redistributing this archived source.

## Nova YouTube — Apache-2.0 status not fully cleared

`sources/incoming/efem360 YouTube Gelişmiş Kontrol Paneli.js` contains Nova-specific structures. The upstream project has been identified as Apache-2.0 in project metadata, but the exact source revision and complete upstream notice set have not yet been verified. See [../docs/UNRESOLVED-SOURCES.md](../docs/UNRESOLVED-SOURCES.md). Do not treat this entry as clearance to redistribute.

## Scope

The source archive is not copied by `scripts/build.mjs`. This file does not resolve the unknown provenance entries listed in [../docs/UNRESOLVED-SOURCES.md](../docs/UNRESOLVED-SOURCES.md).
