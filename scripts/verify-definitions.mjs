/**
 * Weekly definitions verification for the Taurifier icons catalogue.
 *
 * For every definition in index.json: probe its paths on the declared
 * domains and verify a live icon. Anti-impostor guards:
 *  - TLS is always verified (no -k equivalent); failures are dead.
 *  - Final URL registrable domain must match a declared domain
 *    (redirects off-domain are rejected).
 *  - Parked-domain markers (host or body) are rejected.
 *  - Content must be PNG >= minPx, SVG, or ICO with a >=minPx frame.
 *
 * Writes per-definition status back into index.json and a report to
 * verification-report.md. Exit 1 if any definition is dead (the
 * workflow turns that into an issue; status is still committed).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const INDEX = path.join(ROOT, 'index.json');
const REPORT = path.join(ROOT, 'verification-report.md');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const MULTI_SUFFIXES = new Set([
  'co.uk', 'org.uk', 'com.au', 'net.au', 'org.au', 'co.jp', 'or.jp',
  'com.br', 'com.cn', 'co.nz', 'co.za', 'com.mx', 'co.kr',
]);

function registrableDomain(host) {
  const labels = host.toLowerCase().split('.').filter(Boolean);
  if (labels.length <= 2) return labels.join('.');
  const last2 = labels.slice(-2).join('.');
  if (MULTI_SUFFIXES.has(last2)) return labels.slice(-3).join('.');
  return last2;
}

function pngDims(buf) {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  return null;
}

function isConvertibleRaster(buf) {
  // WebP / JPEG / GIF / AVIF — the engine converts these to PNG.
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return 'WebP';
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'JPEG';
  if (buf.length >= 6 && (buf.toString('ascii', 0, 6) === 'GIF87a' || buf.toString('ascii', 0, 6) === 'GIF89a')) {
    return 'GIF';
  }
  if (
    buf.length >= 12 &&
    buf.toString('ascii', 4, 8) === 'ftyp' &&
    ['avif', 'avis'].includes(buf.toString('ascii', 8, 12))
  ) {
    return 'AVIF';
  }
  return null;
}

function isSvg(buf) {
  const head = buf.subarray(0, 512).toString('utf8').trimStart();
  return head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'));
}

function icoMaxPng(buf) {
  if (buf.length < 22 || buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) return null;
  const count = buf.readUInt16LE(4);
  let best = 0;
  for (let i = 0; i < count; i++) {
    const off = 6 + i * 16;
    if (off + 16 > buf.length) break;
    const size = buf.readUInt32LE(off + 8);
    const dataOff = buf.readUInt32LE(off + 12);
    if (dataOff + size > buf.length) continue;
    const dims = pngDims(buf.subarray(dataOff, dataOff + size));
    if (dims) best = Math.max(best, dims.w * dims.h);
  }
  return best > 0 ? best : null;
}

const PARKED_HOST = /(forsale|parked|domain-sale|buydomain)/i;
const PARKED_BODY = /(domain (?:is )?(?:for sale|parked)|this domain may be for sale|buy this domain)/i;

/** Curl fallback for bot-walled hosts (different TLS fingerprint
 * than Node fetch). Returns { buf, finalUrl } or null. */
function probeViaCurl(url) {
  try {
    const out = execFileSync(
      'curl',
      [
        '-sSL', '--connect-timeout', '8', '--max-time', '15', '-A', UA,
        '-w', '\n__FINAL__%{url_effective}', url,
      ],
      {
        maxBuffer: 16 * 1024 * 1024,
        timeout: 20000,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );
    const marker = out.lastIndexOf('\n__FINAL__');
    if (marker === -1) return null;
    const finalUrl = out.subarray(marker + '\n__FINAL__'.length).toString('utf8').trim();
    return { buf: out.subarray(0, marker), finalUrl };
  } catch {
    return null;
  }
}

function judge(buf, finalUrlStr, declaredDomains, minPx, cdnDomains, via) {
  let finalUrl;
  try {
    finalUrl = new URL(finalUrlStr);
  } catch {
    return { ok: false, detail: `bad final URL ${finalUrlStr}` };
  }
  if (PARKED_HOST.test(finalUrl.hostname)) {
    return { ok: false, detail: `parked host ${finalUrl.hostname}` };
  }
  const finalDomain = registrableDomain(finalUrl.hostname);
  const declaredDomainsReg = [
    ...declaredDomains.map(registrableDomain),
    ...cdnDomains.map(registrableDomain),
  ];
  // Self-hosted definition icons (repo files linked directly, e.g.
  // composed black-background logos with no online source) are
  // trusted by construction — they are ours, served from this repo.
  const isSelfHosted =
    finalUrl.hostname === 'raw.githubusercontent.com' &&
    finalUrl.pathname.includes('/HELIX-Origin-Dev/Taurifier-Icons/');
  if (!isSelfHosted && !declaredDomainsReg.includes(finalDomain)) {
    return {
      ok: false,
      detail: `off-domain redirect ${finalUrl.hostname} (declared: ${declaredDomains.join(', ')})`,
    };
  }
  const head = buf.subarray(0, 4096).toString('utf8');
  if (PARKED_BODY.test(head)) return { ok: false, detail: 'parked-domain body' };
  const suffix = via ? ` (via ${via})` : '';
  const dims = pngDims(buf);
  if (dims && Math.max(dims.w, dims.h) >= minPx) {
    return { ok: true, detail: `PNG ${dims.w}x${dims.h} at ${finalUrl.href}${suffix}` };
  }
  if (isSvg(buf)) return { ok: true, detail: `SVG at ${finalUrl.href} (engine rasterizes)${suffix}` };
  const convertible = isConvertibleRaster(buf);
  if (convertible) {
    return { ok: true, detail: `${convertible} at ${finalUrl.href} (engine converts)${suffix}` };
  }
  const icoArea = icoMaxPng(buf);
  if (icoArea !== null) {
    const px = Math.sqrt(icoArea);
    if (px >= minPx) return { ok: true, detail: `ICO frame ${px}px at ${finalUrl.href}${suffix}` };
    return { ok: false, detail: `ICO largest frame ${px}px < ${minPx}` };
  }
  return {
    ok: false,
    detail: dims ? `PNG ${dims.w}x${dims.h} < ${minPx}` : 'not an icon format',
  };
}

async function probe(url, declaredDomains, minPx, cdnDomains = []) {
  // Node fetch first; curl fallback for bot-walled hosts (its TLS
  // fingerprint passes walls that 403/HTML-challenge Node fetch).
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(10000),
      redirect: 'follow',
    });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer().catch(() => new ArrayBuffer(0)));
      const verdict = judge(buf, res.url, declaredDomains, minPx, cdnDomains, null);
      if (verdict.ok) return verdict;
    }
  } catch {
    // fall through to curl
  }
  const curled = probeViaCurl(url);
  if (curled) {
    return judge(curled.buf, curled.finalUrl, declaredDomains, minPx, cdnDomains, 'curl');
  }
  return { ok: false, detail: 'fetch failed (node + curl)' };
}

const data = JSON.parse(fs.readFileSync(INDEX, 'utf8'));
const minPx = data.engine?.minPx ?? 144;

if (process.argv.includes('--schema-only')) {
  const errors = [];
  if (data.version !== 2) errors.push('version must be 2');
  if (typeof minPx !== 'number' || minPx < 16) errors.push('engine.minPx invalid');
  if (!Array.isArray(data.definitions)) errors.push('definitions must be an array');
  for (const def of data.definitions ?? []) {
    if (!def.slug) errors.push('definition missing slug');
    if (!Array.isArray(def.domains)) errors.push(`${def.slug}: domains must be an array`);
    if (!Array.isArray(def.paths)) errors.push(`${def.slug}: paths must be an array`);
  }
  if (!Array.isArray(data.entries)) errors.push('entries must be an array');
  if (errors.length) {
    console.error(`schema validation failed:\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`schema OK: ${data.definitions.length} definitions, minPx=${minPx}`);
  process.exit(0);
}
const definitions = data.definitions ?? [];
const today = new Date().toISOString().slice(0, 10);

const results = [];
for (const def of definitions) {
  const domains = def.domains?.length ? def.domains : [`${def.slug}.com`];
  const paths = def.paths?.length ? def.paths : [];
  let verdict = { ok: false, detail: 'no paths to probe' };
  for (const domain of domains) {
    if (verdict.ok) break;
    for (const p of paths) {
      const url = /^https?:\/\//i.test(p) ? p : `https://${domain}${p.startsWith('/') ? '' : '/'}${p}`;
      const r = await probe(url, domains, minPx, def.cdnDomains ?? []);
      if (r.ok) {
        verdict = r;
        break;
      }
      verdict = r;
    }
  }
  def.status = { lastVerified: today, ok: verdict.ok, detail: verdict.detail };
  results.push({ slug: def.slug, ...verdict });
  console.log(`${verdict.ok ? 'OK  ' : 'DEAD'} ${def.slug}: ${verdict.detail}`);
}

data.generated = today;
fs.writeFileSync(INDEX, JSON.stringify(data, null, 2) + '\n');

const dead = results.filter((r) => !r.ok);
const lines = [
  `# Icon definitions verification — ${today}`,
  '',
  `${results.length - dead.length}/${results.length} definitions verified live.`,
  '',
];
if (dead.length > 0) {
  lines.push('## Dead definitions', '');
  for (const d of dead) lines.push(`- **${d.slug}** — ${d.detail}`);
  lines.push('', 'Fix the paths in index.json `definitions[]` or update the site definition.');
}
fs.writeFileSync(REPORT, lines.join('\n') + '\n');
console.log(`\n${results.length - dead.length}/${results.length} OK; report -> ${REPORT}`);
process.exit(dead.length > 0 ? 1 : 0);
