# SageThumbs 2K vs Icaros

Icaros is a free, well-known Windows shell extension focused primarily on video thumbnails and cover art. SageThumbs 2K adds crash-isolated Rust thumbnails for 521 file types (RAW, PSD, Clip Studio, CAD, 3D, ebooks, comics, Bink/Smacker game video), plus a right-click Convert/Resize Studio, Space QuickLook, OCR, CLI, and MCP server.

Updated: 2026-12-20. Canonical: https://sagethumbs.lunarwerx.com/vs/icaros/. Disclosure: published by LunarWerx, makers of SageThumbs 2K.

| Feature | SageThumbs 2K | Icaros |
|---|---|---|
| Supported formats | 521 file types (image, RAW, PSD, CAD, 3D, video, comics, game-dev) | Video & select cover-art formats |
| Architecture & crash isolation | Crash-isolated, memory-safe Rust | Native C# / FFmpeg-based shell extension |
| Photoshop PSD / Clip Studio .clip | Yes (full-resolution .clip compositing) | No |
| Camera RAW (CR2, NEF, ARW, DNG) | Yes (36 extensions) | No |
| Ebooks & comics (EPUB, CBZ, CBR) | Yes | CBZ/CBR basic cover |
| Right-click Convert / Resize Studio | Yes (free at home) | No |
| Space QuickLook / OCR / Screenshot | Optional Supporter ($2/mo or $20/yr; 14-day trial) | No |
| CLI & MCP server | Yes (st2k CLI + st2k --mcp) | No |
| Personal use price | Free | Free |
| Commercial / work use | $5/mo or $50/yr per PC (subscription) | Free |

## Choose Icaros if...
- Completely free for commercial/office PCs if you only need standard video thumbnails (MKV, WebM, FLV) and nothing else.
- Decades of community familiarity among pure video-collection organizers.

## Choose SageThumbs 2K if...
- Covers 521 formats including camera RAW, PSD/PSB, Clip Studio, HEIC/AVIF/JXL, 3D models, CAD, comics, ebooks, and Bink/Smacker video.
- Out-of-process crash-isolated Rust decoding so malformed files never hang File Explorer.
- Includes right-click Convert/Resize Studio, metadata/C2PA stripping, Details pane metadata, CLI, and MCP server.

## Frequently asked questions

### Can I run SageThumbs 2K instead of Icaros?

Yes. SageThumbs 2K handles video thumbnails (MP4, MKV, MOV, WebM, FLV, Bink, Smacker) plus over 500 image, design, document, 3D, and archive formats in a single crash-isolated extension.

### Is SageThumbs 2K free for personal use like Icaros?

Yes. At home (non-commercial use), all 521 thumbnail formats, Explorer's preview pane, the right-click toolkit (except OCR), the CLI, and updates are free with no account.

### How is commercial use licensed on SageThumbs 2K?

Commercial use requires a per-PC Business subscription: US$5/month or US$50/year (includes every feature and a 7-day evaluation). It is a recurring subscription with no perpetual license.
