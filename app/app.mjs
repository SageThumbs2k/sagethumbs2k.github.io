// SageThumbs 2K browser decoder runtime (100% local WebAssembly, zero uploads).

const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const dropEmpty = document.getElementById('drop-empty');
const previewStage = document.getElementById('preview-stage');
const canvasWrap = document.getElementById('canvas-wrap');
const previewCanvas = document.getElementById('preview-canvas');
const qlModal = document.getElementById('ql-modal');
const qlCanvas = document.getElementById('ql-canvas');
const qlBody = document.getElementById('ql-body');
const qlName = document.getElementById('ql-name');
const qlMeta = document.getElementById('ql-meta');
const qlZoomBtn = document.getElementById('ql-zoom');
const qlCloseBtn = document.getElementById('ql-close');
const btnQuickLook = document.getElementById('btn-quicklook');
const btnChecker = document.getElementById('btn-checker');
const jpegQuality = document.getElementById('jpeg-quality');
const jpegQualityVal = document.getElementById('jpeg-quality-val');
const exportStatus = document.getElementById('export-status');
const formatsGrid = document.getElementById('formats-grid');
const exportButtons = Array.from(document.querySelectorAll('[data-export]'));

let wasm = null;
let current = null; // { name, format, width, height, origWidth, origHeight, rgba }

function setStatus(text, state = '') {
  statusText.textContent = text;
  statusDot.className = 'status-dot' + (state ? ' ' + state : '');
}

function readOut() {
  const ptr = wasm.st2k_out_ptr();
  const len = wasm.st2k_out_len();
  return new Uint8Array(wasm.memory.buffer, ptr, len).slice();
}

function fmtBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function decodeBytes(bytes, name) {
  if (!wasm) return;
  const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const t0 = performance.now();
  const ptr = wasm.st2k_alloc(input.length);
  new Uint8Array(wasm.memory.buffer, ptr, input.length).set(input);
  const rc = wasm.st2k_decode(ptr, input.length, 2048);
  wasm.st2k_dealloc(ptr, input.length);
  const elapsed = performance.now() - t0;
  const out = readOut();

  if (rc !== 0) {
    const msg = new TextDecoder().decode(out);
    setStatus(`Decode failed: ${msg}`, 'error');
    exportStatus.textContent = msg;
    return;
  }

  const dv = new DataView(out.buffer, out.byteOffset, out.byteLength);
  const width = dv.getUint32(0, true);
  const height = dv.getUint32(4, true);
  const origWidth = dv.getUint32(8, true);
  const origHeight = dv.getUint32(12, true);
  const fmtLen = dv.getUint32(16, true);
  const format = new TextDecoder().decode(out.slice(20, 20 + fmtLen));
  const rgba = out.slice(20 + fmtLen);

  current = { name, format, width, height, origWidth, origHeight, rgba };

  renderToCanvas(previewCanvas, rgba, width, height);
  renderToCanvas(qlCanvas, rgba, width, height);
  dropEmpty.classList.add('hidden');
  previewStage.classList.remove('hidden');

  document.getElementById('meta-name').textContent = name;
  document.getElementById('meta-format').textContent = format;
  document.getElementById('meta-dims').textContent =
    origWidth === width && origHeight === height
      ? `${width} x ${height}`
      : `${origWidth} x ${origHeight} (shown ${width} x ${height})`;
  document.getElementById('meta-size').textContent = fmtBytes(input.length);
  document.getElementById('meta-time').textContent = `${elapsed.toFixed(1)} ms`;

  qlName.textContent = name;
  qlMeta.textContent = `${format} · ${origWidth} x ${origHeight} · ${fmtBytes(input.length)}`;

  btnQuickLook.disabled = false;
  exportButtons.forEach((b) => (b.disabled = false));
  exportStatus.textContent = '';
  setStatus(`Decoded ${format} in ${elapsed.toFixed(1)} ms`, 'ready');
}

function renderToCanvas(canvas, rgba, width, height) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = new ImageData(new Uint8ClampedArray(rgba), width, height);
  ctx.putImageData(img, 0, 0);
}

function exportImage(fmtId) {
  if (!wasm || !current) return;
  const extMap = { 0: 'png', 1: 'jpg', 2: 'webp' };
  const mimeMap = { 0: 'image/png', 1: 'image/jpeg', 2: 'image/webp' };
  const quality = Number(jpegQuality.value) || 90;
  const t0 = performance.now();
  const ptr = wasm.st2k_alloc(current.rgba.length);
  new Uint8Array(wasm.memory.buffer, ptr, current.rgba.length).set(current.rgba);
  const rc = wasm.st2k_encode(ptr, current.rgba.length, current.width, current.height, fmtId, quality);
  wasm.st2k_dealloc(ptr, current.rgba.length);
  const out = readOut();
  const elapsed = performance.now() - t0;

  if (rc !== 0) {
    exportStatus.textContent = new TextDecoder().decode(out);
    return;
  }

  const ext = extMap[fmtId];
  const base = current.name.replace(/\.[^.]+$/, '') || 'image';
  const blob = new Blob([out], { type: mimeMap[fmtId] });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${base}.${ext}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  exportStatus.textContent = `Saved ${base}.${ext} (${fmtBytes(out.length)}, ${elapsed.toFixed(1)} ms)`;
}

function toggleQuickLook(show) {
  if (show && !current) return;
  const shouldShow = show ?? qlModal.classList.contains('hidden');
  qlModal.classList.toggle('hidden', !shouldShow);
}

function renderFormats(list) {
  formatsGrid.innerHTML = '';
  for (const item of list) {
    const card = document.createElement('div');
    card.className = 'fmt-card';
    card.innerHTML = `
      <span class="cat">${escapeHtml(item.category)}</span>
      <strong>${escapeHtml(item.name)}</strong>
      <div class="exts">${item.exts.map((e) => '.' + escapeHtml(e)).join(' ')}</div>
      <div class="decoder">${escapeHtml(item.decoder)}</div>
    `;
    formatsGrid.appendChild(card);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Local sample generators so visitors can test real decoders in one click.
function makeSample(kind) {
  if (kind === 'dds-rgba') {
    const w = 128, h = 128;
    const buf = new Uint8Array(128 + w * h * 4);
    const dv = new DataView(buf.buffer);
    buf.set([0x44, 0x44, 0x53, 0x20], 0);
    dv.setUint32(4, 124, true);
    dv.setUint32(8, 0x1007, true);
    dv.setUint32(12, h, true);
    dv.setUint32(16, w, true);
    dv.setUint32(76, 32, true);
    dv.setUint32(80, 0x41, true);
    dv.setUint32(88, 32, true);
    dv.setUint32(92, 0x00FF0000, true);
    dv.setUint32(96, 0x0000FF00, true);
    dv.setUint32(100, 0x000000FF, true);
    dv.setUint32(104, 0xFF000000, true);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = 128 + (y * w + x) * 4;
        const checker = ((x >> 4) ^ (y >> 4)) & 1;
        buf[i + 0] = checker ? 220 : 35;
        buf[i + 1] = Math.round((y / h) * 230);
        buf[i + 2] = Math.round((x / w) * 255);
        buf[i + 3] = 255;
      }
    }
    return { bytes: buf, name: 'sample-rgba.dds' };
  }
  if (kind === 'dds-bc7') {
    const w = 64, h = 64;
    const bx = w / 4, by = h / 4;
    const buf = new Uint8Array(148 + bx * by * 16);
    const dv = new DataView(buf.buffer);
    buf.set([0x44, 0x44, 0x53, 0x20], 0);
    dv.setUint32(4, 124, true);
    dv.setUint32(8, 0x1007, true);
    dv.setUint32(12, h, true);
    dv.setUint32(16, w, true);
    dv.setUint32(76, 32, true);
    dv.setUint32(80, 0x04, true);
    buf.set([0x44, 0x58, 0x31, 0x30], 84);
    dv.setUint32(128, 98, true); // DXGI_FORMAT_BC7_UNORM
    dv.setUint32(132, 3, true);
    dv.setUint32(140, 1, true);
    for (let y = 0; y < by; y++) {
      for (let x = 0; x < bx; x++) {
        const off = 148 + (y * bx + x) * 16;
        // BC7 mode 6 (bit 6 = 1) gradient blocks
        buf[off + 0] = 0x40;
        buf[off + 1] = Math.round((x / bx) * 255);
        buf[off + 2] = Math.round((y / by) * 255);
        buf[off + 3] = 0x80;
        buf[off + 4] = 0xEE;
        buf[off + 5] = 0xFF;
        buf[off + 6] = 0xAA;
        buf[off + 7] = 0xFF;
      }
    }
    return { bytes: buf, name: 'sample-bc7.dds' };
  }
  if (kind === 'psd') {
    const w = 128, h = 128;
    const buf = new Uint8Array(26 + 4 + 4 + 4 + 2 + w * h * 4);
    const dv = new DataView(buf.buffer);
    buf.set([0x38, 0x42, 0x50, 0x53], 0);
    dv.setUint16(4, 1, false);
    dv.setUint16(12, 4, false);
    dv.setUint32(14, h, false);
    dv.setUint32(18, w, false);
    dv.setUint16(22, 8, false);
    dv.setUint16(24, 3, false);
    const p = 26 + 4 + 4 + 4 + 2;
    dv.setUint16(p - 2, 0, false);
    const n = w * h;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const dx = (x - w / 2) / (w / 2);
        const dy = (y - h / 2) / (h / 2);
        const d = Math.hypot(dx, dy);
        buf[p + idx] = Math.round(Math.max(0, 1 - d) * 255);
        buf[p + n + idx] = Math.round((x / w) * 220);
        buf[p + 2 * n + idx] = Math.round((y / h) * 255);
        buf[p + 3 * n + idx] = d < 0.92 ? 255 : 0;
      }
    }
    return { bytes: buf, name: 'sample-composite.psd' };
  }
  if (kind === 'tga') {
    const w = 128, h = 128;
    const buf = new Uint8Array(18 + w * h * 3);
    buf[2] = 2;
    buf[12] = w & 255;
    buf[13] = (w >> 8) & 255;
    buf[14] = h & 255;
    buf[15] = (h >> 8) & 255;
    buf[16] = 24;
    buf[17] = 0x20;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = 18 + (y * w + x) * 3;
        buf[i + 0] = (x ^ y) & 255;
        buf[i + 1] = Math.round((y / h) * 255);
        buf[i + 2] = Math.round((x / w) * 255);
      }
    }
    return { bytes: buf, name: 'sample-texture.tga' };
  }
  if (kind === 'hdr') {
    const w = 64, h = 64;
    const head = new TextEncoder().encode(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`);
    const buf = new Uint8Array(head.length + w * h * 4);
    buf.set(head, 0);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = head.length + (y * w + x) * 4;
        const dx = (x - w / 2) / (w / 2);
        const dy = (y - h / 2) / (h / 2);
        const sun = Math.max(0, 1 - Math.hypot(dx, dy) * 1.6);
        buf[i + 0] = Math.min(255, Math.round(60 + sun * 195));
        buf[i + 1] = Math.min(255, Math.round(80 + sun * 165));
        buf[i + 2] = Math.min(255, Math.round(140 + (1 - y / h) * 100));
        buf[i + 3] = sun > 0.4 ? 131 : 128;
      }
    }
    return { bytes: buf, name: 'sample-sky.hdr' };
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#2dd4bf"/></linearGradient></defs>
    <rect width="256" height="256" rx="40" fill="#0f172a"/>
    <circle cx="128" cy="128" r="78" fill="url(#g)" opacity="0.9"/>
    <path d="M84 156 L120 108 L150 144 L170 120 L194 156 Z" fill="#0f172a"/>
  </svg>`;
  return { bytes: new TextEncoder().encode(svg), name: 'sample-vector.svg' };
}

// Wire events
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fileInput.click();
});
fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  decodeBytes(await file.arrayBuffer(), file.name);
});

for (const ev of ['dragenter', 'dragover']) {
  dropZone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });
}
for (const ev of ['dragleave', 'drop']) {
  dropZone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
  });
}
dropZone.addEventListener('drop', async (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  decodeBytes(await file.arrayBuffer(), file.name);
});

document.getElementById('sample-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sample]');
  if (!btn) return;
  const { bytes, name } = makeSample(btn.dataset.sample);
  decodeBytes(bytes, name);
});

exportButtons.forEach((btn) => {
  btn.addEventListener('click', () => exportImage(Number(btn.dataset.export)));
});

jpegQuality.addEventListener('input', () => {
  jpegQualityVal.textContent = jpegQuality.value;
});

btnQuickLook.addEventListener('click', () => toggleQuickLook(true));
qlCloseBtn.addEventListener('click', () => toggleQuickLook(false));
qlZoomBtn.addEventListener('click', () => {
  const zoomed = qlBody.classList.toggle('zoomed');
  qlZoomBtn.textContent = zoomed ? 'Fit' : '1:1 Zoom';
});
qlModal.addEventListener('click', (e) => {
  if (e.target === qlModal) toggleQuickLook(false);
});
btnChecker.addEventListener('click', () => {
  canvasWrap.classList.toggle('checker');
  qlBody.classList.toggle('checker');
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.code === 'Space' && current) {
    e.preventDefault();
    toggleQuickLook();
  } else if (e.key === 'Escape' && !qlModal.classList.contains('hidden')) {
    toggleQuickLook(false);
  }
});

// Boot WebAssembly
async function boot() {
  try {
    const res = await fetch('./sagethumbs2k_web.wasm');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = await res.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {});
    wasm = instance.exports;

    const vLen = wasm.st2k_version();
    const version = new TextDecoder().decode(readOut().slice(0, vLen));
    const fLen = wasm.st2k_formats();
    const formats = JSON.parse(new TextDecoder().decode(readOut().slice(0, fLen)));
    renderFormats(formats);

    setStatus(`Ready · v${version} (${fmtBytes(bytes.byteLength)} wasm)`, 'ready');
  } catch (err) {
    setStatus(`Failed to load WASM: ${err.message}`, 'error');
  }
}

boot();
