# SageThumbs 2K

> Windows 11 and Windows 10 File Explorer thumbnail extension and right-click media toolkit written in Rust. Adds crash-isolated thumbnails for 521 file types Windows cannot preview on its own, plus a tabbed Convert and Resize Studio, Space-bar Quick preview, OCR, colour picker, screenshot tool, CLI, and MCP server.

Last updated: 2026-12-22. Current version: 7.1.0. Publisher: LunarWerx Studios (LunarWerx LLC).
Canonical URL: https://sagethumbs.lunarwerx.com/
Pricing (machine-readable): https://sagethumbs.lunarwerx.com/pricing.md
Download: https://github.com/LunarWerxs/SageThumbs-2k/releases/latest
SourceForge mirror: https://sourceforge.net/projects/sagethumbs-2k/

## What is SageThumbs 2K?

SageThumbs 2K is a clean-room rebuild of Nikolay Raspopov's classic SageThumbs, written in memory-safe Rust and code-signed by LUNARWERX LLC. Every decode is crash-isolated at every boundary so a malformed or oversized file cannot crash Windows File Explorer.

## Format coverage (521 extensions across 7 categories)

- Image: 340 formats (199 full decode, 141 embedded preview)
- Document: 77 formats
- Camera RAW: 36 formats (CR2, NEF, ARW, RAF, DNG, RW2, and more)
- Video: 32 formats (MP4, MKV, MOV, WebM, FLV, Bink 1 `.bik`, Smacker `.smk`, FLC, and more)
- Audio: 21 formats (FLAC, Opus, Ogg, WAV, MP3, MIDI `.mid`/`.midi`, and more)
- Ebook and comics: 12 formats (EPUB, MOBI, AZW3, CBZ, CBR, DjVu, and more)
- Archive: 3 formats

## What's new in 7.0.0

- Bink 1 (`.bik`) and Smacker (`.smk`) game video thumbnails, duration labels, contact sheets, and `st2k doctor` support via pure-Rust out-of-process decoders.
- 22 additional creative, game-development, and homebrew formats: `.blp`, `.uasset`, `.sbsar`, `.vox`, `.sai2`, `.fig`, `.pur`, `.pyxel`, `.abr`, `.studio3`, `.tx`, `.flc`, `.ies`, `.cube`, `.mscz`, `.mid`, `.midi`, `.wad`, `.nds`, `.nro`, `.3dsx`, and `.pbp`.
- Tabbed Convert Studio and Resize Studio with presets, single-dimension resize (width-only or height-only), custom resize, and keep-aspect toggle.
- Quick preview file listings for PE self-extracting (SFX) and large RAR/7z archives via seekable header reads.
- Full-resolution Clip Studio (`.clip`) layer compositing whenever an embedded `CanvasPreview` is smaller than the canvas dimensions.
- Faster screenshot modes (tap-copy, hold-to-draw, optional window highlight, auto-copy after 1 to 3 strokes) and SIMD alpha/compositing/checkerboard performance upgrades.

## Comparison

| Tool | Explorer thumbnails | Right-click convert/resize | Space-bar preview | Screen OCR | CLI / MCP |
| --- | --- | --- | --- | --- | --- |
| SageThumbs 2K | 521 formats (incl. RAW, PSD, HEIC, Bink/Smacker, 3D, CAD, comics) | Built-in tabbed Studio | Built-in (Supporter/Business) | Built-in (Supporter/Business) | `st2k` CLI + MCP server |
| Icaros | 225 listed types: video, images, camera RAW, ebooks, comics | No | No | No | No |
| MysticThumbs | Wide image coverage | Conversion included | QuickView for enabled images | No | No |
| Original SageThumbs | GFL image formats | Basic right-click convert | Right-click preview | No | No |
| Microsoft PowerToys | SVG and PDF | Separate Image Resizer | Separate Peek | Separate Text Extractor | No |
| QuickLook | No (preview only) | No | Space-bar preview + plugins | No | No |

## Pricing and licensing

- **Personal / non-commercial use:** Free (no account). Includes Explorer thumbnails for all 521 formats, Explorer preview pane, right-click menu (except OCR items), and `st2k` CLI.
- **Supporter (optional, home use):** US$2/month or US$20/year. Unlocks Quick preview, screenshot tool, OCR, settings sync across PCs, and the MCP server. Each has a 14-day free trial with no card or sign-up.
- **Business (paid work, per Windows PC):** Subscription of US$5/month or US$50/year per PC, licensed only while paid. Includes every feature plus priority support. 7-day trial available with no key, account, or card.
- Terms: https://terms.connections.icu/public/terms/sagethumbs-2k
- License: https://github.com/LunarWerxs/SageThumbs-2k/blob/main/.github/LICENSE.md

## Links

- Website: https://sagethumbs.lunarwerx.com/
- Format guides: https://sagethumbs.lunarwerx.com/formats/
- Contact and support: https://sagethumbs.lunarwerx.com/contact.html
- Full AI brief: https://sagethumbs.lunarwerx.com/llms-full.txt
- Short AI brief: https://sagethumbs.lunarwerx.com/llms.txt
- GitHub storefront and issues: https://github.com/LunarWerxs/SageThumbs-2k
- LunarWerx Studios: https://lunarwerx.com/
