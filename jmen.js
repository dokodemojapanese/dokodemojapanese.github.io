// v1.0.502 — builds dicten/ : every JMdict word that Dokodemo does not have yet, with its English meaning.
// ど Dictionary shows these when a search finds nothing (English · Myanmar coming). No API key needed.
// JMdict © EDRDG, CC BY-SA 4.0 (via scriptin/jmdict-simplified).
const fs = require('fs'), { execSync } = require('child_process');
const SH = 20000;
const rel = JSON.parse(execSync('curl -sL https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest').toString());
const as = rel.assets.find(a => /^jmdict-eng-\d.*\.json\.zip$/.test(a.name));
if (!as) { console.log('❌ JMdict asset not found'); process.exit(1); }
execSync(`curl -sL -o /tmp/jm.zip "${as.browser_download_url}" && rm -rf /tmp/jm && unzip -o -q /tmp/jm.zip -d /tmp/jm && mv /tmp/jm/*.json /tmp/jm.json`, { shell: '/bin/bash' });
console.log('JMdict:', as.name);
const have = new Set();
JSON.parse(fs.readFileSync('dict.json', 'utf8')).d.forEach(w => have.add(w[0] + '|' + w[1]));
try { const ix = JSON.parse(fs.readFileSync('dictx/index.json', 'utf8'));
  for (let i = 0; i < ix.n; i++) { const f = `dictx/${String(i).padStart(3, '0')}.json`; if (fs.existsSync(f)) JSON.parse(fs.readFileSync(f, 'utf8')).forEach(w => have.add(w[0] + '|' + w[1])); } } catch (e) {}
const jm = JSON.parse(fs.readFileSync('/tmp/jm.json', 'utf8'));
const out = [];
for (const e of jm.words) {
  const uk = (e.sense[0] && (e.sense[0].misc || []).includes('uk')) || !e.kanji.length;
  const r = (e.kana[0] || {}).text || '', w = uk ? r : (e.kanji[0] || {}).text;
  if (!w || have.has(w + '|' + r)) continue; have.add(w + '|' + r);
  const en = e.sense.slice(0, 2).map(s => s.gloss.slice(0, 3).map(g => g.text).join(', ')).join('; ').slice(0, 90);
  if (!en) continue;
  const alt = [...new Set(e.kanji.map(x => x.text).concat(e.kana.map(x => x.text)))].filter(x => x !== w && x !== r).slice(0, 3).join('・');
  const c = (e.kanji.concat(e.kana)).some(x => x.common) ? 0 : 1;
  out.push(alt ? [w, r === w ? '' : r, en, c, alt] : [w, r === w ? '' : r, en, c]);
}
out.sort((a, b) => a[3] - b[3]);
fs.rmSync('dicten', { recursive: true, force: true }); fs.mkdirSync('dicten');
let n = 0; for (let i = 0; i < out.length; i += SH) fs.writeFileSync(`dicten/${String(n++).padStart(3, '0')}.json`, JSON.stringify(out.slice(i, i + SH)));
fs.writeFileSync('dicten/index.json', JSON.stringify({ n, count: out.length, v: Date.now() }));
console.log('English-only words:', out.length, 'files:', n);
execSync('git config user.name "Dokodemo Bot" && git config user.email "actions@users.noreply.github.com" && git add dicten && (git commit -m "dicten: ' + out.length + ' words (English)" || true) && git pull --rebase -q && git push -q', { shell: '/bin/bash', stdio: 'inherit' });
