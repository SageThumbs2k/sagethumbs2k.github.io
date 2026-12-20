# SageThumbs 2K vs Original SageThumbs 2.0

The original SageThumbs 2.0 relied on legacy C++ and GFL libraries and has gone nearly a decade without updates, leading to Explorer crashes on modern Windows 11 files. SageThumbs 2K is a ground-up Rust rebuild with crash isolation, 521 formats, Windows 11 modern context menus, and active releases.

Updated: 2026-12-20. Canonical: https://sagethumbs.lunarwerx.com/vs/classic-sagethumbs/. Disclosure: published by LunarWerx, makers of SageThumbs 2K.

| Feature | SageThumbs 2K | Original SageThumbs 2.0 |
|---|---|---|
| Language & safety | Memory-safe Rust, out-of-process crash isolation | Legacy C++ / GFL (in-process crashes) |
| Supported formats | 521 file types (HEIC, AVIF, JXL, .clip, .bik, 3D, CAD) | Older image formats (~160 via GFL) |
| Windows 11 modern context menu | Yes (installer) | Classic menu only |
| Windows on Arm (ARM64) | Yes (native ARM64 build) | No |
| Cloud folders (OneDrive / Synology) | Yes (never downloads online-only files) | Legacy shell behavior |
| Code signing | Signed by LUNARWERX LLC | Unsigned legacy binaries |
| Details pane EXIF / tags | Yes (IPropertyStore) | Basic tooltip only |
| CLI & MCP server | Yes (st2k CLI + st2k --mcp) | No |
| Personal use price | Free | Free |

## Choose Original SageThumbs 2.0 if...
- Open-source legacy codebase if you specifically need to run on older 32-bit Windows systems.

## Choose SageThumbs 2K if...
- A corrupt or malformed file cannot crash Windows File Explorer because decoding runs out-of-process in sandboxed Rust.
- Modern format support: HEIC, AVIF, JPEG XL, full-res Clip Studio .clip, Bink/Smacker video, Unreal .uasset, Blender, STL/GLB, EPUB/CBZ.
- Actively maintained (v7.0.0) with code-signed x64 & ARM64 installers, portable zip, Convert/Resize Studio, and MCP server.

## Frequently asked questions

### Why did original SageThumbs crash File Explorer?

Classic SageThumbs decoded files inside Explorer's own process using unmaintained C++/GFL code. SageThumbs 2K runs every decoder out-of-process in memory-safe Rust with panic guards.

### Will SageThumbs 2K work with OneDrive online-only files?

Yes. It adds thumbnails for local files in OneDrive, Synology Drive, and other synced folders without downloading online-only files.

### Can I upgrade from SageThumbs 2.0 on Windows 11?

Yes. Uninstall legacy SageThumbs first to avoid competing shell handlers, then install SageThumbs 2K.
