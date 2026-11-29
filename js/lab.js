// Practice Lab: intro timer, STAR builder, mock interview, and My facts. Everything is saved in this browser only.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('prepkit:' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('prepkit:' + k, JSON.stringify(v)); } catch { /* ignore */ } };
const D = () => globalThis.PREP.lab;
const TOOLS = [['intro', 'Intro timer'], ['star', 'STAR builder'], ['mock', 'Mock interview'], ['facts', 'My facts']];

export function renderLab(view, tool = 'intro') {
  if (!TOOLS.some(t => t[0] === tool)) tool = 'intro';
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Practice Lab</h1>
    <p class="note">Rehearse out loud. Everything you type here is saved only in this browser on this computer. New here? Read <a href="#/cheatsheets/guide-lab" style="color:var(--acc)">How to use the Practice Lab</a>.</p>
    <div class="ptabs">${TOOLS.map(([id, t]) => `<a class="btn ${id === tool ? 'on' : ''}" href="#/lab/${id}">${t}</a>`).join('')}</div><div id="tool"></div></div>`;
  ({ intro, star, mock, facts })[tool](view.querySelector('#tool'));
}

/* ---------- intro timer ---------- */
function intro(el) {
  el.innerHTML = `<div class="tool"><div class="card ctl">
      <label>VERSION</label><select id="ver"><option value="std">Standard (60–90 s)</option><option value="short">Recruiter (30 s)</option><option value="long">HR / manager (2 min)</option></select>
      <label>TARGET</label><div id="target" class="note"></div>
      <label>LIVE TIMER</label><div id="clock" style="font:700 40px 'Space Grotesk'">0:00</div>
      <div style="display:flex;gap:6px"><button class="btn primary" id="go">▶ Start speaking</button><button class="btn" id="stop">■ Stop</button></div>
      <div id="result" class="note"></div>
      <label>HISTORY</label><div id="hist" class="note"></div></div>
    <div class="card out"><textarea id="txt" class="sqlbox" rows="16" aria-label="your introduction"></textarea>
      <div class="scores" id="stats"></div><div id="tips"></div></div></div>`;
  const $ = s => el.querySelector(s);
  const TARGET = { std: [60, 90], short: [25, 35], long: [100, 130] };
  let ver = load('introVer', 'std'), t0 = 0, timer = null;
  const texts = load('intro', { std: D().intro, short: '', long: '' });
  const draw = () => {
    const txt = $('#txt').value, words = (txt.match(/\S+/g) || []).length, secs = Math.round(words / 140 * 60), [lo, hi] = TARGET[ver];
    $('#target').textContent = `${lo}–${hi} seconds ≈ ${Math.round(lo * 140 / 60)}–${Math.round(hi * 140 / 60)} words at 140 words/min`;
    $('#stats').innerHTML = [['WORDS', words, ''], ['EST. TIME AT 140 WPM', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, secs < lo ? 'warn' : secs > hi ? 'bad' : 'good'], ['NUMBERS USED', (txt.match(/\d[\d,.%]*/g) || []).length, ''], ['“I” vs “WE”', `${(txt.match(/\bI\b|\bI'm\b|\bI've\b/g) || []).length} / ${(txt.match(/\bwe\b/gi) || []).length}`, '']].map(([k, v, c]) => `<div class="score"><small>${k}</small><b style="${c ? `color:var(--${c})` : ''}">${esc(v)}</b></div>`).join('');
    const tips = [];
    if (secs > hi) tips.push(`Too long for this version by about ${secs - hi} s: cut the oldest details first.`);
    if (secs < lo && words) tips.push('Short: add one result with a number, or the reason you want this role.');
    if (!/\d/.test(txt) && words) tips.push('No numbers: add at least one measurable result (8 s → under 1 s, 4,000+ users, 60%).');
    if (!/(looking|next|role|interested)/i.test(txt) && words) tips.push('No “future” part: end with what you want next and why this role.');
    if (/\b(hobbies|cricket|my father|native place)\b/i.test(txt)) tips.push('Personal details are better left for when they ask.');
    $('#tips').innerHTML = tips.length ? `<ul style="margin:0;padding-left:18px;line-height:1.7">${tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : (words ? '<p class="note">Structure looks good. Now say it out loud with the timer.</p>' : '');
    texts[ver] = txt; save('intro', texts);
  };
  const hist = () => { const h = load('introRuns', []); $('#hist').innerHTML = h.slice(-6).reverse().map(r => `${esc(r.d)} · ${esc(r.v)} · <b>${r.s}s</b>`).join('<br>') || 'No runs yet.'; };
  $('#ver').value = ver; $('#txt').value = texts[ver] || '';
  $('#ver').onchange = () => { ver = $('#ver').value; save('introVer', ver); $('#txt').value = texts[ver] || ''; draw(); };
  $('#txt').oninput = draw;
  $('#go').onclick = () => { if (timer) return; t0 = Date.now(); $('#result').textContent = 'Speak now…'; timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('#clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 250); };
  $('#stop').onclick = () => {
    if (!timer) return; clearInterval(timer); timer = null;
    const s = Math.round((Date.now() - t0) / 1000), [lo, hi] = TARGET[ver];
    $('#result').innerHTML = s < lo ? `<b style="color:var(--warn)">${s} s: a little fast.</b> Slow down and pause after each result.` : s > hi ? `<b style="color:var(--bad)">${s} s: too long.</b> Cut a detail and try again.` : `<b style="color:var(--good)">${s} s: on target.</b>`;
    const h = load('introRuns', []); h.push({ d: new Date().toLocaleDateString(), v: ver, s }); save('introRuns', h.slice(-30)); hist();
  };
  draw(); hist();
}

/* ---------- STAR builder ---------- */
function star(el) {
  let list = load('stories', D().stories), cur = 0;
  const checks = s => {
    const w = x => (String(x || '').match(/\S+/g) || []).length, out = [];
    const total = ['S', 'T', 'A', 'R'].reduce((n, k) => n + w(s[k]), 0);
    if (!/\bI\b/.test(s.A || '') && /\bwe\b/i.test(s.A || '')) out.push(['bad', 'Action says only “we”: say what YOU did.']);
    if (!/\d/.test(s.R || '')) out.push(['warn', 'Result has no number. Add a measure (time, %, users, money).']);
    if (w(s.S) + w(s.T) > w(s.A)) out.push(['warn', 'Situation + Task are longer than Action. Spend most time on what you did.']);
    if (total > 300) out.push(['warn', `${total} words ≈ ${Math.round(total / 140 * 60)} s spoken. Aim for under 2 minutes (≈ 280 words).`]);
    if (!out.length) out.push(['good', `Good shape: ${total} words ≈ ${Math.round(total / 140 * 60)} s spoken.`]);
    return out;
  };
  const draw = () => {
    const s = list[cur];
    el.innerHTML = `<div class="tool"><div class="card ctl"><label>YOUR STORIES</label><div class="tlist">${list.map((x, i) => `<button class="${i === cur ? 'on' : ''}" data-i="${i}"><i>${i + 1}</i>${esc(x.t || 'Untitled')}</button>`).join('')}</div>
        <button class="btn" id="add">+ New story</button><button class="btn" id="del">Delete this story</button><button class="btn" id="reset">Restore examples</button></div>
      <div class="card out"><input id="t" class="inp" value="${esc(s.t)}" aria-label="story title" style="font-size:16px;font-weight:600">
        ${[['S', 'SITUATION: where, when, what was wrong (1–2 sentences)'], ['T', 'TASK: your responsibility or goal'], ['A', 'ACTION: what YOU did, step by step (the longest part)'], ['R', 'RESULT: measurable outcome, and what you learned']].map(([k, l]) => `<label class="note" style="font:600 11px 'IBM Plex Mono'">${l}</label><textarea data-k="${k}" class="sqlbox" rows="${k === 'A' ? 5 : 3}">${esc(s[k])}</textarea>`).join('')}
        <div id="chk"></div></div></div>`;
    const upd = () => { el.querySelector('#chk').innerHTML = checks(list[cur]).map(([c, m]) => `<div class="callout ${c === 'good' ? 'tip' : 'warn'}" style="margin-top:6px"><span class="ci">${c === 'good' ? '✓' : '!'}</span><div>${esc(m)}</div></div>`).join(''); save('stories', list); };
    el.querySelectorAll('textarea[data-k]').forEach(ta => ta.oninput = () => { list[cur][ta.dataset.k] = ta.value; upd(); });
    el.querySelector('#t').oninput = e => { list[cur].t = e.target.value; save('stories', list); };
    el.querySelector('.tlist').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { cur = +b.dataset.i; draw(); } };
    el.querySelector('#add').onclick = () => { list.push({ t: 'New story', S: '', T: '', A: '', R: '' }); cur = list.length - 1; save('stories', list); draw(); };
    el.querySelector('#del').onclick = () => { if (list.length > 1) { list.splice(cur, 1); cur = 0; save('stories', list); draw(); } };
    el.querySelector('#reset').onclick = () => { list = D().stories.map(x => ({ ...x })); cur = 0; save('stories', list); draw(); };
    upd();
  };
  draw();
}

/* ---------- mock interview ---------- */
function mock(el) {
  const cats = ['All', ...new Set(D().questions.map(q => q[0]))];
  let cat = 'All', q = null, t0 = 0, timer = null;
  el.innerHTML = `<div class="tool"><div class="card ctl"><label>CATEGORY</label><select id="cat">${cats.map(c => `<option>${c}</option>`).join('')}</select>
      <button class="btn primary" id="draw">🎲 Draw a question</button>
      <label>ANSWER TIMER</label><div id="clock" style="font:700 40px 'Space Grotesk'">0:00</div><button class="btn" id="stop">■ Stop timer</button>
      <p class="note">Aim: HR answers 45–90 s, STAR stories under 2 min, “tell me about yourself” 60–90 s.</p></div>
    <div class="card out"><div id="qbox" style="font:600 22px 'Space Grotesk';min-height:60px">Press “Draw a question”, then answer out loud.</div>
      <button class="btn" id="hint" hidden>Show hint</button><div id="hintbox" class="callout tip" hidden></div>
      <h4 class="note" style="margin-top:14px">ALL QUESTIONS (${D().questions.length})</h4><ol class="exps">${D().questions.map(x => `<li><b>${esc(x[0])}</b> · ${esc(x[1])}</li>`).join('')}</ol></div></div>`;
  const $ = s => el.querySelector(s);
  const stop = () => { clearInterval(timer); timer = null; };
  $('#cat').onchange = () => { cat = $('#cat').value; };
  $('#draw').onclick = () => {
    const pool = D().questions.filter(x => cat === 'All' || x[0] === cat); q = pool[Math.floor(Math.random() * pool.length)];
    $('#qbox').textContent = q[1]; $('#hint').hidden = false; $('#hintbox').hidden = true;
    stop(); t0 = Date.now(); timer = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('#clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 250);
  };
  $('#stop').onclick = stop;
  $('#hint').onclick = () => { $('#hintbox').hidden = false; $('#hintbox').innerHTML = `<span class="ci">✓</span><div>${esc(q[2])}<br><a href="#/${q[3]}/1" style="color:var(--acc)">Open the lesson →</a></div>`; };
}

/* ---------- my facts ---------- */
function facts(el) {
  const v = load('facts', Object.fromEntries(D().facts.map(f => [f[0], f[2]])));
  const confirmed = load('factsOk', {});
  el.innerHTML = `<div class="card out" style="max-width:980px"><p class="note" style="margin:0">Read this before every recruiter or HR call. Amber items need checking against your documents; tick “confirmed” once checked.</p>
    ${D().facts.map(([k, l, , warn]) => `<div class="blk" style="margin-top:8px"><b style="display:flex;justify-content:space-between">${esc(l)}${warn ? `<label class="note" style="font-weight:400"><input type="checkbox" data-ok="${k}" ${confirmed[k] ? 'checked' : ''}> confirmed</label>` : ''}</b>
      <input class="inp" data-k="${k}" value="${esc(v[k] ?? '')}">${warn ? `<div class="note" data-w="${k}" style="color:var(--warn)">⚠ ${esc(warn)}</div>` : ''}</div>`).join('')}</div>`;
  const sync = () => D().facts.forEach(([k, , , w]) => { if (w) el.querySelector(`[data-w="${k}"]`).hidden = !!confirmed[k] && !!v[k]; });
  el.querySelectorAll('[data-k]').forEach(i => i.oninput = () => { v[i.dataset.k] = i.value; save('facts', v); sync(); });
  el.querySelectorAll('[data-ok]').forEach(c => c.onchange = () => { confirmed[c.dataset.ok] = c.checked; save('factsOk', confirmed); sync(); });
  sync();
}
