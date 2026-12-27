/* Dokodemo — Myanmar translation pipeline (runs only in GitHub Actions).
   TASK=kanji : kanji.json entries without a Myanmar meaning  -> kmm.json   {"篆":"..."}
   TASK=dict  : ALL JMdict words (~210,000) that are not in dict.json -> dictx/NNN.json + dictx/index.json
                [word, reading, Myanmar, English, 0, 0, other spellings '取扱い・取り扱い']
   TASK=kd2500: 漢字字典2500 (Dev app): words without a (matching) Myanmar meaning + example sentences in kdw.json -> kdmm.json
   TASK=sci   : science term dictionaries (Dev app: phy/dmat/dche/dbio .json → hw [English, Japanese, page]) -> scimm.json {"id|English":mm}
   TASK=n1q   : 新にほんご500問 N1 — Myanmar explanation of every question, read from the answer-page images (books2/n1qN.json) -> n1qmm.json {"p.12":[{n,a,mm}]}
   The app reads kmm.json / dictx/* by itself — no index.html upload needed when new data arrives.
   Needs the GitHub Secret GEMINI_API_KEY. Data: JMdict / KANJIDIC2 (EDRDG, CC BY-SA 4.0). */
const fs = require('fs'), { execSync } = require('child_process');
const KEY = process.env.GEMINI_API_KEY, TASK = process.env.TASK || 'kanji';
const BUDGET = (+process.env.MINUTES || 170) * 60e3, T0 = Date.now();
const GAP = +process.env.GAP_MS || 4500;          // pause between requests (free tier ≈ 15 per minute)
const SHARD = 5000;                                // dictionary words per dictx file
if (!KEY) { console.log('❌ GEMINI_API_KEY secret is missing'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const left = () => BUDGET - (Date.now() - T0);
const MY = /[က-႟]/;

let MODEL = process.env.MODEL || '', MODELS = [];
async function pickModel() {
  if (MODEL) return MODEL;
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': KEY } });
  const j = await r.json();
  if (j.error) { console.log('❌ Gemini key problem:', j.error.status || '', (j.error.message || '').slice(0, 200)); process.exit(1); }
  const ms = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => m.name.replace('models/', ''))
    .filter(n => /^gemini-[\d.]+-flash(-\d+)?$/.test(n));
  const ver = n => parseFloat(n.split('-')[1]) || 0;
  ms.sort((a, b) => ver(b) - ver(a));
  console.log('flash models:', ms.join(', ') || '(none)');
  MODELS = ms; MODEL = ms[0] || 'gemini-flash-latest';
  return MODEL;
}

let SYS = `You translate Japanese dictionary entries into Myanmar (Burmese) for Myanmar learners of Japanese.
Rules: Myanmar Unicode only (never Zawgyi). Short dictionary style, 1–4 meanings separated by "၊ ".
Natural everyday Myanmar words. Do not add explanations, romanization or English.
Call the language မြန်မာ (never ဗမာ). Return ONLY a JSON array of strings, same order and same length as the input.`;

let quotaHits = 0, bad = 0, busy = 0; const tried = new Set(), spent = new Set();
async function ask(items) {            // items: [{w, r, en}]  -> array of Myanmar strings (or null)
  const prompt = 'Translate each entry. Input JSON:\n' + JSON.stringify(items.map(x => [x.w, x.r || '', x.en])) + '\nOutput: a JSON array of ' + items.length + ' Myanmar strings only, e.g. ["နေ၊ နေ့","တစ်"]';
  for (let t = 0; t < 20; t++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYS }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } })
    }).catch(e => ({ ok: false, status: 0, text: async () => String(e) }));
    if (res.status === 429) {                        // each Flash model has its own free daily quota → move on to the next one
      if (++quotaHits >= 3) { spent.add(MODEL); const nx = MODELS.find(m => !spent.has(m)); if (!nx) return 'QUOTA'; console.log('➡️ quota used up, switching model to', nx); MODEL = nx; quotaHits = 0; continue; }
      await sleep(65e3); continue; }
    if (!res.ok) {
      const t = await res.text(); console.log('HTTP', res.status, MODEL, (t.match(/"message": *"([^"]{0,120})/) || [, t.slice(0, 120)])[1]);
      if (res.status === 503 || res.status === 500) {               // model busy → try the next Flash model
        if (++busy >= 2) { busy = 0; const i = MODELS.indexOf(MODEL), nx = MODELS.slice(i + 1).concat(MODELS.slice(0, i)).find(m => !spent.has(m));
          if (nx && nx !== MODEL) { console.log('➡️ busy, switching model to', nx); MODEL = nx; continue; } }
      }
      if (res.status === 404 || res.status === 400) {               // model retired → switch to the model Google suggests
        const m = /models\/(gemini-[\w.\-]+)/g; let x, nm = null; while ((x = m.exec(t))) if (x[1] !== MODEL) nm = x[1];
        if (nm && !tried.has(nm) && !spent.has(nm)) { tried.add(nm); console.log('➡️ switching model to', nm); MODEL = nm; continue; }
        if (++bad >= 2) {                                           // this model is gone → use another one; never lose finished work
          spent.add(MODEL); const nx = MODELS.find(m => !spent.has(m)); if (!nx) { console.log('no usable model left'); return 'QUOTA'; }
          console.log('➡️ not usable, switching model to', nx); MODEL = nx; bad = 0; quotaHits = 0; continue; }
      }
      await sleep(15e3); continue; }
    quotaHits = 0; bad = 0; busy = 0;
    try {
      const j = await res.json(); const txt = j.candidates[0].content.parts.map(p => p.text).join('');
      const a = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
      const pick = v => {                                   // accept "…", ["盧","ro","…"], {"mm":"…"} — whatever shape the model returns
        if (typeof v === 'string') return v;
        if (Array.isArray(v)) return [...v].reverse().find(x => typeof x === 'string' && MY.test(x)) || null;
        if (v && typeof v === 'object') return Object.values(v).reverse().find(x => typeof x === 'string' && MY.test(x)) || null;
        return null };
      if (Array.isArray(a) && a.length === items.length) {
        const out = a.map(v => { const s = pick(v); return (s && MY.test(s)) ? s.trim().replace(/\s*[,、]\s*/g, '၊ ') : null });
        const ok = out.filter(Boolean).length; console.log(`✔ ${MODEL}: ${ok}/${items.length}`);
        if (!ok) console.log('sample reply:', txt.slice(0, 300));
        return out; }
      console.log('length mismatch', a && a.length, items.length);
    } catch (e) { console.log('parse error', e.message); }
    await sleep(5e3);
  }
  return null;
}

function commit(msg) {
  try {
    execSync('git add -A kmm.json dictx 2>/dev/null; git add -A kdmm.json scimm.json n1qmm.json 2>/dev/null || true', { stdio: 'inherit', shell: '/bin/bash' });
    execSync(`git diff --cached --quiet || (git commit -m "${msg}" && (git push || (git pull --rebase -X ours && git push)))`, { stdio: 'inherit', shell: '/bin/bash' });
  } catch (e) { console.log('commit failed', e.message); }
}

async function runKanji() {
  const kj = JSON.parse(fs.readFileSync('kanji.json', 'utf8'));
  const out = fs.existsSync('kmm.json') ? JSON.parse(fs.readFileSync('kmm.json', 'utf8')) : {};
  const todo = Object.keys(kj).filter(k => !kj[k][3] && !out[k] && kj[k][4]);
  console.log('kanji to translate:', todo.length);
  let n = 0, lastSave = Date.now();
  for (let i = 0; i < todo.length && left() > 60e3; i += 200) {
    const part = todo.slice(i, i + 200).map(k => ({ w: k, r: kj[k][1] || kj[k][2] || '', en: kj[k][4] }));
    const a = await ask(part); if (a === 'QUOTA') { console.log('daily quota reached'); break; }
    if (a) part.forEach((x, j) => { if (a[j]) { out[x.w] = a[j]; n++ } });
    fs.writeFileSync('kmm.json', JSON.stringify(out));
    if (Date.now() - lastSave > 10 * 60e3) { commit(`kmm.json: ${Object.keys(out).length} kanji`); lastSave = Date.now(); }
    await sleep(GAP);
  }
  console.log('translated this run:', n, 'total:', Object.keys(out).length);
  commit(`kmm.json: ${Object.keys(out).length} kanji (Myanmar meanings)`);
}

/* kdw.json {page:[[cell,kanji,[[word,reading,mm,en,check?]],[sentence,English]]]} → kdmm.json {"w|word|reading":mm, "s|page|cell":mm} */
async function runKd2500() {
  if (!fs.existsSync('kdw.json')) return;
  const kd = JSON.parse(fs.readFileSync('kdw.json', 'utf8')), F = 'kdmm.json';
  const out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}, W = [], S = [], seen = new Set(), SYS0 = SYS;
  for (const p of Object.keys(kd)) for (const [c, k, ws, s] of kd[p]) {
    for (const w of ws) { const id = 'w|' + w[0] + '|' + w[1]; if ((!w[2] || w[4]) && !out[id] && !seen.has(id)) { seen.add(id); W.push({ id, w: w[0], r: w[1], en: w[3] }) } }
    const id = 's|' + p + '|' + c; if (s && s[0] && !out[id]) S.push({ id, w: s[0], r: '', en: s[1] });
  }
  console.log('kd2500 words:', W.length, 'sentences:', S.length);
  let last = Date.now();
  const run = async (L, n, sys) => {
    SYS = sys;
    for (let i = 0; i < L.length && left() > 60e3; i += n) {
      const part = L.slice(i, i + n), a = await ask(part); if (a === 'QUOTA') { console.log('daily quota reached'); return false; }
      if (a) part.forEach((x, j) => { if (a[j]) out[x.id] = a[j] });
      fs.writeFileSync(F, JSON.stringify(out));
      if (Date.now() - last > 3 * 60e3) { commit(`kdmm.json: ${Object.keys(out).length}`); last = Date.now(); }
      await sleep(GAP);
    }
    return true;
  };
  const ok = await run(S, 40, `You translate example sentences from a Japanese kanji dictionary into Myanmar (Burmese) for Myanmar learners of Japanese.
Rules: Myanmar Unicode only (never Zawgyi). Translate the whole Japanese sentence faithfully into natural everyday spoken-style Myanmar; match its politeness.
The text was read by OCR: use the English only to resolve small reading errors. No explanations, romanization or English.
Call the language မြန်မာ (never ဗမာ). Return ONLY a JSON array of strings, same order and same length as the input.`);
  if (ok) await run(W, 120, SYS0 + `\nThe third field is the English meaning printed in the textbook (read by OCR): give the Myanmar meaning for that sense.`);
  SYS = SYS0; commit(`kdmm.json: ${Object.keys(out).length} (kanji dictionary 2500, Myanmar)`);
}

/* v700: science term dictionaries → scimm.json {"phy|acceleration": "အရှိန်"} */
async function runSci() {
  const F = 'scimm.json', out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}, L = [];
  const SUB = { phy: 'physics', dmat: 'mathematics', dche: 'chemistry', dbio: 'biology' };
  for (const b of Object.keys(SUB)) { if (!fs.existsSync(b + '.json')) continue;
    for (const [en, ja] of JSON.parse(fs.readFileSync(b + '.json', 'utf8')).hw || []) { const id = b + '|' + en; if (!out[id]) L.push({ id, w: ja.replace(/[．.]\s*$/, ''), r: SUB[b], en }) } }
  console.log('science terms to translate:', L.length);
  const SYS0 = SYS; SYS = `You translate English–Japanese school science dictionary headwords into Myanmar (Burmese) for Myanmar students.
Each input is [Japanese term, subject, English term]. Give the standard Myanmar school term for that subject (as used in Myanmar textbooks), 1–3 short equivalents separated by "၊ ".
If the usual Myanmar term is a loan word, write it in Myanmar script. Keep chemical formulas, symbols and numbers as they are.
Myanmar Unicode only (never Zawgyi). No explanations, romanization or English. Return ONLY a JSON array of strings, same order and same length as the input.`;
  let last = Date.now();
  for (let i = 0; i < L.length && left() > 60e3; i += 100) {
    const part = L.slice(i, i + 100), a = await ask(part); if (a === 'QUOTA') { console.log('daily quota reached'); break; }
    if (a) part.forEach((x, j) => { if (a[j]) out[x.id] = a[j] });
    fs.writeFileSync(F, JSON.stringify(out));
    if (Date.now() - last > 3 * 60e3) { commit(`scimm.json: ${Object.keys(out).length}`); last = Date.now(); }
    await sleep(GAP);
  }
  SYS = SYS0; commit(`scimm.json: ${Object.keys(out).length} science terms (Myanmar)`);
}

/* v701: 新にほんご500問 N1 — Gemini reads each answer page (こたえ) and writes its own short Myanmar explanation per question */
const N1Q_SYS = `You help Myanmar learners preparing for JLPT N1. You get one ANSWER page (こたえ) of a Japanese drill book.
For every numbered question on the page, write a short explanation in Myanmar (Burmese, Unicode, never Zawgyi), in your own words:
- the meaning of the correct answer word / grammar pattern in Myanmar, and its reading in hiragana if it is a kanji word
- why it fits the sentence; if useful, one short note on why a tempting wrong choice does not fit
2–4 short sentences. You may quote the answer word or grammar pattern, but do NOT copy or translate the page's own explanation text, and do not copy whole example sentences.
Return ONLY a JSON array: [{"n": question number, "a": correct choice number, "mm": "Myanmar explanation"}], one object per question, in page order.`;
async function askImg(b64) {
  for (let t = 0; t < 12; t++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: N1Q_SYS }] }, contents: [{ role: 'user', parts: [{ inline_data: { mime_type: 'image/webp', data: b64 } }, { text: 'Explain every question on this answer page.' }] }],
        generationConfig: { temperature: 0.3, responseMimeType: 'application/json' } }) }).catch(e => ({ ok: false, status: 0, text: async () => String(e) }));
    if (res.status === 429) { if (++quotaHits >= 3) { spent.add(MODEL); const nx = MODELS.find(m => !spent.has(m)); if (!nx) return 'QUOTA'; console.log('➡️ quota used up, switching model to', nx); MODEL = nx; quotaHits = 0; continue } await sleep(65e3); continue }
    if (!res.ok) { const x = await res.text(); console.log('HTTP', res.status, MODEL, x.slice(0, 160));
      if (res.status >= 400 && res.status < 500 && ++bad >= 2) { spent.add(MODEL); const nx = MODELS.find(m => !spent.has(m)); if (!nx) return 'QUOTA'; MODEL = nx; bad = 0 } await sleep(15e3); continue }
    quotaHits = 0; bad = 0;
    try { const j = await res.json(), txt = j.candidates[0].content.parts.map(p => p.text).join(''), a = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
      const out = (Array.isArray(a) ? a : []).filter(o => o && +o.n > 0 && typeof o.mm === 'string' && MY.test(o.mm)).map(o => ({ n: +o.n, a: +o.a || 0, mm: o.mm.trim() }));
      if (out.length) { console.log(`✔ ${MODEL}: ${out.length} questions`); return out } console.log('empty reply', txt.slice(0, 200)) } catch (e) { console.log('parse error', e.message) }
    await sleep(5e3) }
  return null }
async function runN1q() {
  const F = 'n1qmm.json', out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}, D = JSON.parse(fs.readFileSync('n1q.json', 'utf8')), todo = [];
  for (let p = 1; p <= 4; p++) D.g[p].c.forEach((c, ci) => { if (ci) c.pg.forEach((g, i) => { if (i % 2 && !out[g.n]) todo.push([p, g.n]) }) });
  console.log('n1q answer pages to explain:', todo.length); const img = {}; let last = Date.now();
  for (const [p, n] of todo) { if (left() < 90e3) break;
    if (!img[p]) { const r = await fetch(`https://dokodemojapanese.github.io/books2/n1q${p + 1}.json`); if (!r.ok) { console.log('image file', p + 1, r.status); continue } img[p] = await r.json() }
    const src = (img[p][n] || [''])[0]; if (!src) continue;
    const a = await askImg(src.slice(src.indexOf(',') + 1)); if (a === 'QUOTA') { console.log('daily quota reached'); break }
    if (a) { out[n] = a; fs.writeFileSync(F, JSON.stringify(out)) }
    if (Date.now() - last > 3 * 60e3) { commit(`n1qmm.json: ${Object.keys(out).length} pages`); last = Date.now() }
    await sleep(GAP) }
  commit(`n1qmm.json: ${Object.keys(out).length} answer pages, ${Object.values(out).reduce((s, a) => s + a.length, 0)} questions (Myanmar)`) }

function jmdictFile() {
  if (fs.existsSync('/tmp/jm.json')) return '/tmp/jm.json';
  const rel = JSON.parse(execSync('curl -sL https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest').toString());
  const as = rel.assets.find(a => /^jmdict-eng-\d.*\.json\.zip$/.test(a.name));
  if (!as) throw new Error('JMdict asset not found');
  execSync(`curl -sL -o /tmp/jm.zip "${as.browser_download_url}" && unzip -o -q /tmp/jm.zip -d /tmp/jm && mv /tmp/jm/*.json /tmp/jm.json`, { shell: '/bin/bash' });
  console.log('JMdict:', as.name);
  return '/tmp/jm.json';
}

async function runDict() {
  const have = new Set();
  JSON.parse(fs.readFileSync('dict.json', 'utf8')).d.forEach(w => have.add(w[0] + '|' + w[1]));
  fs.mkdirSync('dictx', { recursive: true });
  const IDX = 'dictx/index.json';
  const idx = fs.existsSync(IDX) ? JSON.parse(fs.readFileSync(IDX, 'utf8')) : { n: 0, count: 0 };
  for (let i = 0; i < idx.n; i++) { const f = `dictx/${String(i).padStart(3, '0')}.json`; if (fs.existsSync(f)) JSON.parse(fs.readFileSync(f, 'utf8')).forEach(w => have.add(w[0] + '|' + w[1])); }
  const jm = JSON.parse(fs.readFileSync(jmdictFile(), 'utf8'));
  const list = [];
  for (const e of jm.words) {
    const uk = (e.sense[0] && (e.sense[0].misc || []).includes('uk')) || !e.kanji.length;   // usually written in kana
    const r = (e.kana[0] || {}).text || '', w = uk ? r : (e.kanji[0] || {}).text;
    if (!w || have.has(w + '|' + r)) continue; have.add(w + '|' + r);
    const alt = [...new Set(e.kanji.map(x => x.text).concat(e.kana.map(x => x.text)))].filter(x => x !== w && x !== r).slice(0, 6).join('・');
    const en = e.sense.slice(0, 3).map(s => s.gloss.slice(0, 3).map(g => g.text).join(', ')).join('; ').slice(0, 160);
    if (!en) continue;
    const common = (e.kanji.concat(e.kana)).some(x => x.common);
    list.push({ w, r, en, alt, c: common ? 0 : 1 });
  }
  list.sort((a, b) => a.c - b.c);                     // common words first
  console.log('dictionary words left:', list.length);
  let cur = idx.n ? JSON.parse(fs.readFileSync(`dictx/${String(idx.n - 1).padStart(3, '0')}.json`, 'utf8')) : [];
  if (!idx.n || cur.length >= SHARD) { cur = []; idx.n++; }
  const save = () => { fs.writeFileSync(`dictx/${String(idx.n - 1).padStart(3, '0')}.json`, JSON.stringify(cur)); fs.writeFileSync(IDX, JSON.stringify(idx)); };
  let lastSave = Date.now();
  for (let i = 0; i < list.length && left() > 60e3; i += 150) {
    const part = list.slice(i, i + 150);
    const a = await ask(part); if (a === 'QUOTA') { console.log('daily quota reached'); break; }
    if (a) part.forEach((x, j) => {
      if (!a[j]) return; idx.count++;
      cur.push(x.alt ? [x.w, x.r, a[j], x.en, 0, 0, x.alt] : [x.w, x.r, a[j], x.en, 0, 0]);
      if (cur.length >= SHARD) { save(); cur = []; idx.n++; }
    });
    save();
    if (Date.now() - lastSave > 10 * 60e3) { commit(`dictx: ${idx.count} words`); lastSave = Date.now(); }
    await sleep(GAP);
  }
  save(); commit(`dictx: ${idx.count} words (Myanmar)`);
  console.log('total extra words:', idx.count);
}

(async () => {
  console.log('model:', await pickModel(), '· task:', TASK);
  if (!/^gemini/.test(MODEL)) { console.log('❌ no Gemini model found — check the GEMINI_API_KEY'); process.exit(1); }
  execSync('git config user.name "Dokodemo Bot" && git config user.email "actions@users.noreply.github.com"', { shell: '/bin/bash' });
  if (TASK === 'n1q' || TASK === 'all') await runN1q();
  if (TASK === 'sci' || TASK === 'all') await runSci();
  if (TASK === 'kd2500' || TASK === 'all') await runKd2500();
  if (TASK === 'kanji' || TASK === 'all') await runKanji();
  if ((TASK === 'dict' || TASK === 'all') && left() > 5 * 60e3) await runDict();
})().catch(e => { console.log('❌', e); process.exit(1); });
