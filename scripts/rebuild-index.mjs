/**
 * Rebuild index.html from index.json (the catalogue source of truth).
 *
 * Standardized sibling layout: each taurifier-* repo carries a root
 * index.json ({kind, count, entries:[{slug, iconUrl, ...}]}); its
 * index.html (file-index anchors + kind/count script the combined
 * index proxy reads) is GENERATED from it — never hand-edited.
 *
 * Usage: node scripts/rebuild-index.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));
const entries = Array.isArray(data.entries) ? data.entries : [];
const kind = data.kind || 'icons';
const anchors = entries
  .map((e) => `  <li><a href="${e.iconUrl || e.href || ''}">${e.slug}</a></li>`)
  .join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>taurifier-icons</title>
<meta name="description" content="Official site icons for Taurifier">
<script type="application/json">
{ "kind": "${kind}", "count": ${entries.length} }
</script>
</head>
<body>
<h1>Taurifier Icons</h1>
<p>Official site icons for Taurifier-wrapped apps (primary sources and
rounded-square alt variations). Icon resources are being prepared and
will be uploaded when ready.</p>
<div id="file-index">
<ul>
${anchors}
</ul>
</div>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log(`index.html rebuilt from index.json (${entries.length} entries)`);
