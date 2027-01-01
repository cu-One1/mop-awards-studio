/* Messengers of Peace Awards Studio. Everything runs in this browser; nothing is uploaded. */
(() => {
  const $ = i => document.getElementById(i), TEXT = { b1: 'MESSENGERS OF PEACE', b2: 'AWARDS', h1: 'Messengers of Peace Awards', h2: 'Celebrating young people taking action', h3: 'With the support of', h4: 'the Kingdom of Saudi Arabia' };
  const DESIGN = { 1: 'Ocean', 2: 'Midnight', 3: 'Shape' }, PX = { '4x5': '1080x1350', '9x16': '1080x1920' }, bytes = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), adj = () => ({ a: { x: 0, y: 0, z: 1 }, c: { x: 0, y: 0, z: 1, pop: 330, wide: false, bg: 'photo' } });
  const fresh = (o = {}) => ({ id: uid(), name: 'Awardee Name', country: 'Country', category: 'Category', cc: '', flag: null, photo: null, adj: adj(), ...o });
  const doc = { common: { ...TEXT, nso: null }, people: [fresh()] }; let cur = doc.people[0], opt = 3, size = '4x5', at = null, playing = 0, job = null;
  const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('This image could not be opened')); i.src = src; });
  const url = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  const copy = (b, w = b.width, h = b.height) => { const c = Render.mk(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, w, h); return c; };
  const blob = (c, t = 'image/png', q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('The image could not be made')), t, q)), slug = s => (s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '') || 'Awardee');

  // ---- flags
  const NAME = { US: 'United States of America', PS: 'Palestine', HK: 'Hong Kong', MO: 'Macao', CG: 'Congo', CD: 'DR Congo', MM: 'Myanmar', EU: 'European Union', XK: 'Kosovo', 'GB-ENG': 'England', 'GB-SCT': 'Scotland', 'GB-WLS': 'Wales', 'GB-NIR': 'Northern Ireland' };
  const ALSO = { US: 'usa america امريكا', GB: 'uk great britain england بريطانيا انجلترا', AE: 'uae emirates', SA: 'ksa', CZ: 'czech republic', TR: 'turkey', CI: 'ivory coast', SZ: 'swaziland', MK: 'macedonia', MM: 'burma', CD: 'drc democratic republic of the congo kinshasa', CG: 'republic of the congo brazzaville', CV: 'cape verde', TL: 'east timor', VA: 'holy see', KR: 'republic of korea', NL: 'holland', LA: 'lao', RU: 'russian federation', BN: 'brunei darussalam', SY: 'syrian arab republic', IR: 'islamic republic', VN: 'viet nam', TZ: 'united republic', MD: 'republic of moldova', BO: 'plurinational', VE: 'bolivarian', FM: 'federated states', PS: 'state of palestine palestinian', 'GB-ENG': 'انجلترا', 'GB-SCT': 'اسكتلندا', 'GB-WLS': 'ويلز', 'GB-NIR': 'ايرلندا الشمالية' };
  const region = l => { const d = new Intl.DisplayNames([l], { type: 'region' }); return c => { try { return d.of(c); } catch { return ''; } }; }, en = region('en'), other = ['ar', 'fr', 'es'].map(region), flags = {}, title = c => NAME[c] || en(c) || c;
  const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f\u0640\u064b-\u0655]/g, '').toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const flagOf = cc => { if (!cc || !MOP.flags[cc]) return null; const f = flags[cc]; if (f) return f.ok ? f.i : null; const i = new Image(); flags[cc] = { i }; flags[cc].p = new Promise(r => { i.onload = () => { flags[cc].ok = 1; show(); r(); }; i.onerror = r; }); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MOP.flags[cc]); return null; };
  const flagReady = async p => { if (p.cc && !p.flag) { flagOf(p.cc); await flags[p.cc]?.p; } };

  // ---- preview
  const main = new Render.Scene(1), SWATCH = { 1: '#0094b4', 2: '#4d006e', 3: '#82e6de' }; let due = 0, spots = null, unit = 1, set = false;
  function paint() { due = 0; main.set(cur, doc.common, opt, size); const c = $('cv'); if (c.width !== main.w || c.height !== main.h) { c.width = main.w; c.height = main.h; } main.draw(c.getContext('2d'), at); fit(); overlay(); }
  function fit() { const w = $('wrap'), k = Math.min(w.clientWidth / 1080, w.clientHeight / main.H); unit = Math.max(.05, k); const a = $('art').style; a.width = 1080 * unit + 'px'; a.height = main.H * unit + 'px'; a.setProperty('--u', unit); }
  function show() { if (!set) return; due ||= requestAnimationFrame(paint); }
  function seek(v) { const d = Render.FRAMES[opt] / Render.FPS; at = v == null || v >= 1 ? null : v * d; show(); }
  function play() { if (playing) { cancelAnimationFrame(playing); playing = 0; $('play').textContent = 'Play motion'; seek(null); return; } finish(); shut(); const d = Render.FRAMES[opt] / Render.FPS * 1000, t0 = performance.now(); $('play').textContent = 'Stop'; const f = n => { const v = (n - t0) / d; if (v >= 1) { playing = 0; $('play').textContent = 'Play motion'; seek(null); return; } seek(Math.max(0, v)); playing = requestAnimationFrame(f); }; playing = requestAnimationFrame(f); }
  const still = () => { if (playing) play(); seek(null); };

  // ---- the parts of the design that open when pressed
  const PARTS = { name: 'Name', country: 'Country', category: 'Category', h2: 'Top left text', h3: 'Top right text', h4: 'Top right text, second line', flag: 'Flag', nso: 'NSO logo', photo: 'Add a photo' }, TEXTS = ['name', 'country', 'category', 'h2', 'h3', 'h4'], zone = {};
  for (const k in PARTS) { const b = zone[k] = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', TEXTS.includes(k) ? 'Edit ' + PARTS[k].toLowerCase() : PARTS[k]); $('over').append(b); }
  zone.flag.className = 'pick'; zone.photo.className = 'photo'; zone.photo.textContent = 'Add a photo';
  const marks = document.createElement('div'); $('over').append(marks);
  const box = (e, x, y, w, h) => { const H = main.H; e.style.left = x / 10.8 + '%'; e.style.top = y / H * 100 + '%'; if (w != null) { e.style.width = w / 10.8 + '%'; e.style.height = h / H * 100 + '%'; } };
  function overlay() {
    $('over').hidden = at != null; if (at != null) return; spots = Render.spots(cur, doc.common, opt, main.G); $('over').style.setProperty('--c', opt === 3 ? '#62259966' : '#62259980');
    for (const k in zone) { const r = spots[k].rect; if (k === 'photo') box(zone[k], r[0] + r[2] / 2, r[1] + r[3] * .62); else box(zone[k], ...r); }
    for (const k of ['h2', 'h3', 'h4']) zone[k].style.setProperty('--c', opt === 3 ? '#0094b480' : '#ffffff90');
    zone.photo.hidden = !!cur.photo; $('cv').classList.toggle('empty', !cur.photo); const n = doc.common.nso; zone.nso.className = n ? 'pick' : 'add'; zone.nso.textContent = n ? '' : '+ NSO logo';
    const c = !cur.category && ed !== 'category'; zone.category.className = c ? 'add' : ''; zone.category.textContent = c ? '+ Category' : ''; if (ed) { zone[ed].classList.add('on'); cursor(); } if (shown) seat();
  }
  // small windows, placed beside what was pressed
  let shown = null, anchor = null;
  function open(id, by) { finish(); if (playing) still(); if (shown) $(shown).hidden = true; shown = id; anchor = by; $(id).hidden = false; seat(); }
  function shut() { if (!shown) return; $(shown).hidden = true; shown = null; }
  function seat() {
    const p = $(shown), r = anchor.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, W = innerWidth, H = innerHeight, g = 10; let x, y;
    if (shown === 'popPhoto') { const a = $('art').getBoundingClientRect(); x = a.right + g; if (x + w > W - 12) x = W - w - 12; y = a.top + 60; }
    else if (anchor.closest('header')) { x = r.right - w; y = r.bottom + g; } else { x = r.left + r.width / 2 - w / 2; y = r.top - h - g; if (y < 12) { y = 12; x = r.right + g + w < W - 12 ? r.right + g : r.left - g - w; } }
    p.style.left = Math.max(12, Math.min(W - w - 12, x)) + 'px'; p.style.top = Math.max(12, Math.min(H - h - 12, y)) + 'px';
  }
  addEventListener('pointerdown', e => { const t = e.target; if (shown && !t.closest('.pop') && !anchor.contains(t) && !(shown === 'popPhoto' && t === $('cv'))) shut(); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && shown) { const a = anchor; shut(); a.focus?.(); } }); addEventListener('resize', () => show()); new ResizeObserver(() => show()).observe($('wrap'));

  // ---- typing straight on the design: a hidden text box takes the keys, the design shows the result, the caret and the selection
  const T = $('typer'), LIMIT = { name: 90, country: 60, category: 90, h2: 90, h3: 60, h4: 60 }, START = { name: 'Awardee Name', country: 'Country', category: 'Category' }; let ed = null, sel = null;
  const home = k => k in START ? cur : doc.common;
  function edit(k, e) {
    if (ed !== k) { finish(); shut(); if (at != null || playing) still(); main.set(cur, doc.common, opt, size); spots = Render.spots(cur, doc.common, opt, main.G); ed = k; const v = home(k)[k]; T.maxLength = LIMIT[k]; T.value = v; T.setAttribute('aria-label', PARTS[k]); T.focus({ preventScroll: true });
      const s = spots[k].runs[0].s * unit, r = spots[k].rect, z = Math.min(2.6, Math.max(1, 14 / s)); $('art').style.transformOrigin = `${(k === 'h2' ? r[0] : k[0] === 'h' ? r[0] + r[2] : r[0] + r[2] / 2) / 10.8}% ${r[1] / main.H * 100}%`; $('art').style.transform = z > 1.05 ? `scale(${z})` : '';
      if (!e || v === START[k]) T.select(); else put(k, e); hint(); show(); } else if (e) put(k, e);
  }
  const where = (k, e) => { const r = $('cv').getBoundingClientRect(), s = 1080 / r.width; return Render.nearest(spots[k].runs, (e.clientX - r.left) * s, (e.clientY - r.top) * s); };
  function put(k, e) { const i = where(k, e); T.setSelectionRange(i, i); sel = i; cursor(); }
  function finish() {
    if (!ed) return; const k = ed, o = home(k); ed = null; sel = null; zone[k].classList.remove('on'); marks.replaceChildren(); $('art').style.transform = ''; const v = o[k].split('\n').map(t => t.trim()).filter(Boolean).join('\n'); o[k] = v || (k === 'category' ? '' : START[k] || TEXT[k]); if (document.activeElement === T) T.blur(); if (k === 'name') list(); hint(); show(); keep();
  }
  function cursor() {
    if (!ed || !spots) return; const R = spots[ed].runs, a = T.selectionStart, b = T.selectionEnd, H = main.H, out = [], add = (c, x, y, w, h) => { const s = document.createElement('span'); s.className = c; box(s, x, y, w, h); if (c === 'car') s.style.width = ''; out.push(s); };
    if (a === b) { const c = Render.caret(R, a); add('car', c.x, c.y - c.s * .82, 0, c.s * 1.06); T.style.left = c.x / 10.8 + '%'; T.style.top = (c.y - c.s) / H * 100 + '%'; }
    else for (const r of R) { const i = Math.max(a, r.i), j = Math.min(b, r.i + r.t.length); if (j > i) { const p = Render.caret([r], i), q = Render.caret([r], j); add('sel', Math.min(p.x, q.x), r.y - r.s * .82, Math.abs(q.x - p.x), r.s * 1.06); } }
    marks.replaceChildren(...out);
  }
  T.oninput = () => { if (!ed) return; if (ed !== 'name' && /\n/.test(T.value)) { const i = T.selectionStart; T.value = T.value.replace(/\s*\n\s*/g, ' '); T.setSelectionRange(i, i); } home(ed)[ed] = T.value; show(); keep(); };
  T.onkeydown = e => { if (e.isComposing) return; if (e.key === 'Escape' || (e.key === 'Enter' && ed !== 'name')) { e.preventDefault(); const k = ed; finish(); zone[k].focus({ preventScroll: true }); } else if (e.key === 'Tab') { e.preventDefault(); const i = TEXTS.indexOf(ed) + (e.shiftKey ? -1 : 1); if (TEXTS[i]) edit(TEXTS[i]); else finish(); } };
  T.onblur = finish; document.addEventListener('selectionchange', () => { if (ed) cursor(); }); T.onselect = cursor; T.onkeyup = cursor;
  for (const k of TEXTS) { const b = zone[k]; b.onpointerdown = e => { if (e.button) return; e.preventDefault(); edit(k, e); b.setPointerCapture(e.pointerId); }; b.onpointermove = e => { if (ed === k && sel != null && e.buttons) { const i = where(k, e); T.setSelectionRange(Math.min(sel, i), Math.max(sel, i)); cursor(); } }; b.ondblclick = () => { T.select(); cursor(); }; b.onclick = e => { if (!e.detail && ed !== k) edit(k); }; }
  zone.flag.onclick = () => { open('popFlag', zone.flag); $('ccq').value = ''; find(); reveal(); $('ccq').focus(); };
  zone.nso.onclick = () => { if (doc.common.nso) open('popNso', zone.nso); else { finish(); $('nsoFile').click(); } }; zone.photo.onclick = () => { finish(); $('photo').click(); };
  const photoBox = () => { if (!cur.photo) return; fill(); open('popPhoto', $('cv')); };
  $('people').onclick = e => shown === 'popPeople' ? shut() : open('popPeople', e.currentTarget); $('get').onclick = e => shown === 'popGet' ? shut() : open('popGet', e.currentTarget);

  const press = (g, v) => $(g).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
  function fill() {
    const p = cur.photo, c = cur.adj.c; mark(); $('shapeTools').hidden = opt !== 3; $('zoom').value = (opt === 3 ? c : cur.adj.a).z; $('pop').value = c.pop; $('bg').value = c.bg; $('bg').disabled = !p?.src; $('wide').checked = c.wide; press('designs', opt); press('sizes', size); hint(); list();
  }
  function hint() {
    const n = $('hint'), p = cur.photo; n.className = ''; if (ed) { n.textContent = ed === 'name' ? 'Type the name. Press Enter to choose where it breaks, click outside when done.' : 'Type the text. Press Enter when done.'; return; }
    if (!p) { n.textContent = 'Click anything on the design to change it. Photos never leave this computer.'; return; } if (Render.place(cur, opt).s / (p.scale || 1) > 1.7) { n.className = 'warn'; n.textContent = 'This photo is small, so the person looks soft. Ask for a larger original.'; } else n.textContent = 'Drag the person to move them, or click them for size and other options.';
  }
  function list() {
    const u = $('list'); u.textContent = ''; $('people').textContent = doc.people.length > 1 ? `Awardees (${doc.people.length})` : 'Awardees'; for (const p of doc.people) { const li = document.createElement('li'), b = document.createElement('button'), r = document.createElement('button'); li.className = p === cur ? 'on' : ''; b.className = 'go'; b.type = r.type = 'button'; if (p === cur) b.setAttribute('aria-current', 'true');
      if (p.photo) { const f = p.photo.faces?.[0], k = p.photo, s = f ? f.h * 1.9 : Math.min(k.w, k.h); if (!k.icon) { const c = Render.mk(68, 68); c.getContext('2d').drawImage(k.cut, f ? f.x + f.w / 2 - s / 2 : (k.w - s) / 2, f ? f.y + f.h / 2 - s * .55 : 0, s, s, 0, 0, 68, 68); k.icon = c.toDataURL(); } const i = new Image(); i.src = k.icon; i.alt = ''; b.append(i); } else { const s = document.createElement('span'); s.className = 'no'; b.append(s); }
      { const s = document.createElement('span'); s.className = 'nm'; s.textContent = b.title = p.name.replace(/\s+/g, ' ') || 'No name'; b.append(s); } b.onclick = () => { cur = p; shut(); still(); fill(); show(); keep(); }; r.className = 'rm'; r.textContent = '×'; r.setAttribute('aria-label', 'Remove ' + p.name); r.hidden = doc.people.length < 2 || p !== cur;
      r.onclick = () => { if (r.dataset.sure) { doc.people.splice(doc.people.indexOf(p), 1); if (cur === p) cur = doc.people[0]; db.del(p.id); fill(); show(); keep(); } else { r.dataset.sure = 1; r.textContent = 'Remove?'; r.style.fontSize = '14px'; setTimeout(list, 3000); } }; li.append(b, r); u.append(li); }
  }
  // flag finder: type in English, Arabic, French or Spanish, then press the flag
  const mark = () => { for (const { b } of finder) b.setAttribute('aria-pressed', !cur.flag && b.dataset.c === cur.cc); };
  const reveal = () => { const b = $('flags').querySelector('[aria-pressed=true]'); $('flags').scrollTop = b ? b.offsetTop - $('flags').offsetTop - 60 : 0; };
  function find() {
    const q = plain($('ccq').value), n = q.startsWith('ال') ? q.slice(2) : q, hit = []; for (const f of finder) { let s = q ? 9 : 0; if (q) for (const [i, w] of f.words.entries()) if (w === q || w === 'ال' + n) s = Math.min(s, 0); else if (w.startsWith(q) || w.startsWith('ال' + n)) s = Math.min(s, i ? 2 : 1); else if ((' ' + w).includes(' ' + q)) s = Math.min(s, 3); else if (q.length > 2 && w.includes(n)) s = Math.min(s, 4); if (s < 9) hit.push([s, f]); }
    hit.sort((a, b) => a[0] - b[0]); $('flags').replaceChildren(...hit.map(h => h[1].b)); $('noflag').hidden = !!hit.length; $('flags').hidden = !hit.length; $('flags').scrollTop = 0;
  }
  async function pick(c) { still(); cur.cc = c; cur.flag = null; cur.country = title(c); mark(); shut(); flagOf(c); await flags[c]?.p; show(); keep(); }
  $('ccq').oninput = find; $('ccq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('flags').firstChild; if (b && $('ccq').value.trim()) pick(b.dataset.c); } };
  const small2 = async f => { const i = await image(await url(f)); const k = Math.min(1, 1200 / Math.max(i.width, i.height)); return k < 1 && f.type !== 'image/svg+xml' ? image(copy(i, i.width * k, i.height * k).toDataURL()) : i; };
  const file = (id, fn) => $(id).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { $('err').textContent = ''; await fn(f); } catch (x) { fail(x); } };
  const fail = x => { console.error(x); $('err').textContent = x.message || 'Something went wrong. Try again.'; $('busy').hidden = true; clearTimeout(et); et = setTimeout(() => $('err').textContent = '', 9000); }; let et;
  file('flagFile', async f => { cur.flag = await small2(f); mark(); shut(); still(); keep(); }); file('nsoFile', async f => { doc.common.nso = await small2(f); shut(); still(); keep(); });
  $('flagUp').onclick = () => $('flagFile').click(); $('nsoUp').onclick = () => $('nsoFile').click(); $('swap').onclick = () => { shut(); $('photo').click(); };
  $('nsoX').onclick = () => { doc.common.nso = null; shut(); show(); keep(); };

  // ---- background removal
  let worker, ready, wait; const busy = (m, p) => { $('busy').hidden = m == null; $('busyT').textContent = m || ''; $('busyP').value = p || 0; };
  const script = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'js/' + s + '.js'; e.onload = ok; e.onerror = () => no(Error('A file is missing: js/' + s + '.js. Keep the whole folder together.')); document.head.append(e); });
  const unpack = async (pre, n, from, to) => { let s = []; for (let i = 1; i <= n; i++) { busy('Preparing background removal, first time only', from + (to - from) * i / n); await script(`${pre}-${i}`); s.push(self.MOP_BIN[`${pre}-${i}`]); delete self.MOP_BIN[`${pre}-${i}`]; } return new Uint8Array(await new Response(new Blob([bytes(s.join(''))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };
  function engine() {
    return ready ||= (async () => { const wasm = await unpack('engine', MOP.parts.engine, 0, .2), model = await unpack('model', MOP.parts.model, .2, .8); busy('Preparing background removal, first time only', .9);
      worker = new Worker(URL.createObjectURL(new Blob([MOP.worker], { type: 'text/javascript' }))); await new Promise((ok, no) => { worker.onerror = e => (console.error('worker', e.message),0) || no(Error('Background removal could not start in this browser. Use the latest Chrome or Edge.')); worker.onmessage = e => { const d = e.data; if (d.type === 'ready') ok(); else if (d.type === 'progress') busy(d.m, d.p); else if (d.type === 'error') wait ? wait[1](Error(d.m)) : no(Error(d.m)); else wait[0](d); }; const yunet = bytes(MOP.yunet).buffer; worker.postMessage({ type: 'init', wasm: wasm.buffer, model: model.buffer, yunet }, [wasm.buffer, model.buffer, yunet]); });
    })().catch(e => { ready = null; throw e; });
  }
  const seal = p => { const c = p.cut || (p.cut = Render.mk(p.w, p.h)), x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(p.fg, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(p.mask, 0, 0); p.v = (p.v || 0) + 1; return p; };
  let line = Promise.resolve();
  const usePhoto = (f, who = cur) => line = line.then(() => take(f, who)).catch(fail);
  async function take(f, who) {
    $('err').textContent = ''; still(); busy('Opening the photo', .02); let b; try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { throw Error('This photo could not be opened. Save it as JPG or PNG and try again.'); }
    const k = Math.min(1, 3200 / Math.max(b.width, b.height)), src = copy(b, b.width * k, b.height * k), w = src.width, h = src.height; let clear = false;
    if (/png|webp/.test(f.type)) { const t = copy(src, Math.min(200, w), Math.min(200, h)).getContext('2d').getImageData(0, 0, Math.min(200, w), Math.min(200, h)).data; let n = 0; for (let i = 3; i < t.length; i += 4) n += t[i] < 20; clear = n > t.length / 4 * .05; }
    await engine(); const send = async img => { const r = await createImageBitmap(img); return new Promise((ok, no) => { wait = [ok, no]; worker.postMessage({ type: 'cut', bmp: r }, [r]); }); }; const r = await send(src).catch(e => { if (clear) return { faces: [] }; throw e; }); wait = null;
    const p = seal({ w, h, src: clear ? null : src, fg: clear ? src : copy(r.fg), mask: clear ? copy(src) : copy(r.mask), faces: r.faces }); p.first = copy(p.mask); who.photo = p; who.adj = adj(); const n = p.faces.length; if (n !== 1) who.adj.c.pop = n ? 590 : 330; who.adj.c.wide = n > 2; if (clear) who.adj.c.bg = 'colour'; busy(null); fill(); show(); keep(who, true);
  }
  file('photo', f => usePhoto(f));
  addEventListener('dragover', e => { e.preventDefault(); if ([...e.dataTransfer.types].includes('Files')) $('drop').hidden = false; }); addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; }); addEventListener('drop', e => { e.preventDefault(); $('drop').hidden = true; const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) usePhoto(f); });
  addEventListener('paste', e => { const f = [...e.clipboardData.files].find(f => f.type.startsWith('image/')); if (f) usePhoto(f); });

  // ---- moving the person on the design; a press without moving opens the photo options
  const A = () => opt === 3 ? cur.adj.c : cur.adj.a, cv = $('cv'); let drag, far;
  const pt = e => { const r = cv.getBoundingClientRect(), G = main.G, s = 1080 / r.width; return [((e.clientX - r.left) * s - G.up[1]) / G.up[0], ((e.clientY - r.top) * s - G.up[2]) / G.up[0]]; };
  cv.onpointerdown = e => { if (ed) { finish(); return; } if (!cur.photo || e.button) return; still(); cv.setPointerCapture(e.pointerId); drag = pt(e); far = [e.clientX, e.clientY]; };
  cv.onpointermove = e => { if (!drag) return; if (far && Math.hypot(e.clientX - far[0], e.clientY - far[1]) < 4) return; far = null; const p = pt(e); A().x += p[0] - drag[0]; A().y += p[1] - drag[1]; drag = p; show(); };
  cv.onpointerup = cv.onpointercancel = e => { if (!drag) return; const tap = far && e.type === 'pointerup', p = drag; drag = far = null; if (tap) { if (p[0] > 100 && p[0] < 980 && p[1] > 100 && p[1] < 890 && shown !== 'popPhoto') photoBox(); else shut(); } else keep(); };
  cv.addEventListener('wheel', e => { if (!cur.photo || ed) return; e.preventDefault(); A().z = Math.min(2, Math.max(.5, A().z * Math.exp(-e.deltaY * .001))); $('zoom').value = A().z; hint(); show(); keep(); }, { passive: false });
  cv.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); photoBox(); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && cur.photo) { e.preventDefault(); const s = e.shiftKey ? 10 : 2; A().x += d[0] * s; A().y += d[1] * s; show(); keep(); } };
  $('zoom').oninput = e => { A().z = +e.target.value; hint(); show(); keep(); }; $('pop').oninput = e => { cur.adj.c.pop = +e.target.value; show(); keep(); }; $('bg').onchange = e => { cur.adj.c.bg = e.target.value; show(); keep(); }; $('wide').onchange = e => { cur.adj.c.wide = e.target.checked; show(); keep(); };
  $('centre').onclick = () => { Object.assign(A(), { x: 0, y: 0, z: 1 }); fill(); show(); keep(); }; $('photoX').onclick = () => { cur.photo = null; cur.adj = adj(); db.del(cur.id); shut(); fill(); show(); keep(); };

  // ---- export
  const down = async (b, n) => {
    if (self.claude?.use) { const d = await claude.use('downloads'); if (!d) throw Error('This preview cannot save files here. Use the studio folder on your computer.'); try { await d.save({ filename: n, data: b }); } catch (e) { console.warn(e); throw Error('The file was not saved. Press Download again and accept the prompt.'); } return; }
     const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }, fname = (p, o, s, x) => `${slug(p.name)}_${DESIGN[o]}_${PX[s]}.${x}`;
  async function still1(p, o, s) { await flagReady(p); const S = new Render.Scene(1).set(p, doc.common, o, s), c = Render.mk(S.w, S.h); S.draw(c.getContext('2d')); return blob(c); }
  async function codec(w, h) { if (!self.VideoEncoder) return null; for (const c of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) for (const hardwareAcceleration of ['prefer-software', 'no-preference']) { const g = { codec: c, width: w, height: h, framerate: Render.FPS, bitrate: 14e6, bitrateMode: 'variable', latencyMode: 'quality', hardwareAcceleration, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(g)).supported) return g; } catch { } } return null; }
  // broadcast-standard colour (BT.709, limited range), the same as the approved videos
  function yuv(d, w, h, o) {
    const d32 = new Uint32Array(d.buffer), n = w * h, U = n, V = n + (n >> 2);
    for (let i = 0; i < n; i++) { const p = d32[i]; o[i] = 16.5 + .182586 * (p & 255) + .614231 * (p >> 8 & 255) + .062007 * (p >> 16 & 255); }
    for (let y = 0, q = 0; y < h; y += 2) for (let x = 0; x < w; x += 2, q++) { const i = y * w + x, a = d32[i], b = d32[i + 1], c = d32[i + w], e = d32[i + w + 1], r = (a & 255) + (b & 255) + (c & 255) + (e & 255), g = (a >> 8 & 255) + (b >> 8 & 255) + (c >> 8 & 255) + (e >> 8 & 255), l = (a >> 16 & 255) + (b >> 16 & 255) + (c >> 16 & 255) + (e >> 16 & 255); o[U + q] = 128.5 - .0251610 * r - .0846431 * g + .1098041 * l; o[V + q] = 128.5 + .1098041 * r - .0997355 * g - .0100686 * l; }
    return o;
  }
  async function film(p, o, s, tick, stop) {
    await flagReady(p); const S = new Render.Scene(1).set(p, doc.common, o, s), g = await codec(S.w, S.h); if (!g) throw Error('This browser cannot make MP4 videos. Open the studio in the latest Chrome or Edge.');
    const m = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: S.w, height: S.h, frameRate: Render.FPS }, fastStart: 'in-memory' }); let bad; const e = new VideoEncoder({ output: (c, d) => m.addVideoChunk(c, d?.decoderConfig ? { ...d, decoderConfig: { ...d.decoderConfig, colorSpace: CS } } : d), error: x => bad = x }); e.configure(g);
    const B = new Uint8Array(S.w * S.h * 1.5), CS = { matrix: 'bt709', primaries: 'bt709', transfer: 'bt709', fullRange: false }, c = Render.mk(S.w, S.h), x = c.getContext('2d', { alpha: false }), N = S.dur, step = 1e6 / Render.FPS;
    for (let i = 0; i < N; i++) { if (stop.on) { e.close(); return null; } S.draw(x, i / Render.FPS); const f = new VideoFrame(yuv(x.getImageData(0, 0, S.w, S.h).data, S.w, S.h, B), { format: 'I420', codedWidth: S.w, codedHeight: S.h, timestamp: Math.round(i * step), duration: Math.round(step), colorSpace: CS }); e.encode(f, { keyFrame: i % 60 === 0 }); f.close(); while (e.encodeQueueSize > 4 && !bad) await new Promise(r => setTimeout(r, 4)); if (bad) throw bad; if (i % 5 === 0) { tick(i / N); await new Promise(r => setTimeout(r)); } }
    await e.flush(); if (bad) throw bad; e.close(); m.finalize(); return new Blob([m.target.buffer], { type: 'video/mp4' });
  }
  async function run(fn) { if (job) return; finish(); shut(); still(); job = { on: false }; $('err').textContent = ''; $('job').hidden = false; for (const b of ['png', 'mp4', 'zip']) $(b).disabled = true; const say = (t, p) => { $('jobT').textContent = t; $('jobP').value = p; }; say('Starting', 0); let lock; try { lock = await navigator.wakeLock?.request('screen').catch(() => 0); await fn(say, job); } catch (x) { fail(x); } lock?.release?.(); job = null; $('job').hidden = true; for (const b of ['png', 'mp4', 'zip']) $(b).disabled = false; }
  $('stop').onclick = () => { if (job) job.on = true; }; const snap = () => (finish(), { ...cur, adj: structuredClone(cur.adj) });
  $('png').onclick = () => { const p = snap(), o = opt, s = size; run(async say => { say('Making the image', .5); await down(await still1(p, o, s), fname(p, o, s, 'png')); }); };
  $('mp4').onclick = () => { const p = snap(), o = opt, s = size; run(async (say, st) => { const b = await film(p, o, s, v => say(`Making the video, ${Math.round(v * 100)}%`, v), st); if (b) await down(b, fname(p, o, s, 'mp4')); }); };
  $('zip').onclick = () => run(async (say, st) => {
    const on = [...$('set').querySelectorAll('input:checked')].map(i => i.value), who = $('who').value === 'all' ? doc.people : [cur], J = []; for (const p of who) for (const o of [1, 2, 3]) for (const s of ['4x5', '9x16']) for (const x of ['png', 'mp4']) if (on.includes('o' + o) && on.includes(s) && on.includes(x)) J.push([p, o, s, x]); if (!J.length) throw Error('Tick at least one design, one size and one format.');
    const out = [], z = new fflate.Zip((e, d) => { if (e) throw e; out.push(d); }), used = {}, W = J.map(j => j[3] === 'mp4' ? 12 : 1), all = W.reduce((a, b) => a + b); let d = 0;
    for (let i = 0; i < J.length; i++) { if (st.on) return; const [p, o, s, x] = J[i], go = v => say(`${p.name.replace(/\s+/g, ' ')}: ${DESIGN[o]} ${x === 'mp4' ? 'video' : 'image'}, ${i + 1} of ${J.length}`, (d + v * W[i]) / all); go(0); const b = x === 'png' ? await still1(p, o, s) : await film(p, o, s, go, st); if (!b) return; let dir = used[p.id]; if (!dir) { dir = slug(p.name); if (Object.values(used).includes(dir)) dir += '_' + p.id.slice(-3); used[p.id] = dir; } const f = new fflate.ZipPassThrough(`${dir}/${fname(p, o, s, x)}`); z.add(f); f.push(new Uint8Array(await b.arrayBuffer()), true); d += W[i]; await new Promise(r => setTimeout(r)); } z.end(); await down(new Blob(out, { type: 'application/zip' }), who.length > 1 ? 'Awards_Set.zip' : slug(cur.name) + '.zip');
  });

  // ---- keeping work: this browser remembers it, and a project file moves it to another computer
  const db = (() => { let h; const o = () => h ||= new Promise((ok, no) => { const r = indexedDB.open('mop-awards-studio-2', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); const t = async (m, f) => { const d = await o(); return new Promise((ok, no) => { const x = d.transaction('s', m), r = f(x.objectStore('s')); x.oncomplete = () => ok(r.result); x.onerror = () => no(x.error); }); }; return { get: k => t('readonly', s => s.get(k)), put: (k, v) => t('readwrite', s => s.put(v, k)), del: k => t('readwrite', s => s.delete(k)).catch(() => { }), clear: () => t('readwrite', s => s.clear()) }; })();
  try { indexedDB.deleteDatabase('mop-awards-studio'); } catch { }   // work saved by the first version is removed
  const photoOut = async p => ({ w: p.w, h: p.h, faces: p.faces, src: p.src && await blob(p.src, 'image/jpeg', .95), fg: await blob(p.src ? p.fg : p.fg, p.src ? 'image/jpeg' : 'image/png', .95), mask: await blob(p.mask), first: await blob(p.first) });
  const photoIn = async d => { const b = async v => v && copy(await createImageBitmap(v)); return seal({ w: d.w, h: d.h, faces: d.faces, src: await b(d.src), fg: await b(d.fg), mask: await b(d.mask), first: await b(d.first) }); };
  const meta = () => ({ v: 1, common: { ...doc.common, nso: doc.common.nso?.src || null }, people: doc.people.map(({ id, name, country, category, cc, flag, adj, photo }) => ({ id, name, country, category, cc, flag: flag?.src || null, adj, has: !!photo })), cur: cur.id, opt, size });
  let kt; const dirty = new Set(); function keep(who, photo) { if (photo) dirty.add(who); clearTimeout(kt); $('saved').textContent = 'Saving'; kt = setTimeout(async () => { try { for (const p of [...dirty]) { dirty.delete(p); if (p.photo && doc.people.includes(p)) await db.put(p.id, await photoOut(p.photo)); } await db.put('doc', meta()); $('saved').textContent = 'Saved on this computer'; } catch { $('saved').textContent = 'Not saved automatically. Use Save project.'; } }, 700); }
  async function load(m, getPhoto) { const common = { ...TEXT, ...m.common, b1: TEXT.b1, b2: TEXT.b2, h1: TEXT.h1, nso: m.common.nso ? await image(m.common.nso) : null }, people = []; for (const q of m.people) { const ph = q.has ? await getPhoto(q) : null; people.push(fresh({ ...q, has: undefined, flag: q.flag ? await image(q.flag) : null, photo: ph ? await photoIn(ph) : null })); } if (!people.length) throw Error('empty'); doc.common = common; doc.people = people; cur = people.find(p => p.id === m.cur) || people[0]; opt = m.opt || 3; size = m.size || '4x5'; }
  $('save').onclick = async () => { try { const m = meta(); for (const q of m.people) { const p = doc.people.find(p => p.id === q.id); if (p.photo) { const o = await photoOut(p.photo); for (const k of ['src', 'fg', 'mask', 'first']) if (o[k]) o[k] = await url(o[k]); q.photo = o; } } await down(new Blob([JSON.stringify(m)], { type: 'application/json' }), 'Awards_Project.json'); } catch (x) { fail(x); } };
  $('clear').onclick = async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Press again to delete all photos and names'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Clear all work from this browser'; }, 4000); return; } clearTimeout(kt); dirty.clear(); await db.clear().catch(() => { }); doc.common = { ...TEXT, nso: null }; doc.people = [cur = fresh()]; $('saved').textContent = ''; shut(); still(); fill(); };
  $('open').onclick = () => $('openFile').click(); file('openFile', async f => { let m; try { m = JSON.parse(await f.text()); if (m.v !== 1 || !Array.isArray(m.people)) throw 0; } catch { throw Error('This is not a studio project file.'); } const un = async v => v && new Blob([bytes(v.slice(v.indexOf(',') + 1))], { type: v.slice(5, v.indexOf(';')) }); await load(m, async q => { const o = { ...q.photo }; for (const k of ['src', 'fg', 'mask', 'first']) o[k] = await un(o[k]); return o; }); still(); fill(); show(); doc.people.forEach(p => p.photo && dirty.add(p)); keep(); });
  $('add').onclick = () => { cur = fresh(); doc.people.push(cur); shut(); still(); fill(); keep(); edit('name'); };
  function rows(t) { const R = [[]]; let f = '', q = false; const sep = (t.split('\n')[0].match(/[,;\t]/) || [','])[0]; t = t.replace(/^\ufeff/, ''); for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += c; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === sep) { R.at(-1).push(f); f = ''; } else if (c === '\n') { R.at(-1).push(f); f = ''; R.push([]); } else if (c !== '\r') f += c; } R.at(-1).push(f); return R.map(r => r.map(v => v.trim())).filter(r => r.some(Boolean)); }
  $('csv').onclick = () => $('csvFile').click(); file('csvFile', async f => { const R = rows(await f.text()), H = R[0].map(h => h.toLowerCase()), col = (...n) => H.findIndex(h => n.some(k => h.includes(k))), N = col('name'), Q = col('country'), K = col('category', 'project'); if (N < 0) throw Error('The list needs a first row with the titles: Name, Country, Category.'); const add = R.slice(1).filter(r => r[N]).map(r => { const c = Q < 0 ? '' : r[Q] || '', p = plain(c), cc = p && (codes.find(k => plain(k) === p) || finder.find(f => f.words.includes(p))?.c) || ''; return fresh({ name: r[N], country: c.length === 2 && cc ? title(cc) : c || 'Country', cc, category: K < 0 ? 'Category' : r[K] || '' }); }); if (!add.length) throw Error('No names were found in this list.'); const blank = p => !p.photo && p.name === 'Awardee Name'; doc.people = doc.people.filter(p => !blank(p)).concat(add); cur = add[0]; still(); fill(); show(); keep(); });

  // ---- start
  const codes = Object.keys(MOP.flags).sort((a, b) => title(a).localeCompare(title(b)));
  const eye = new IntersectionObserver(l => { for (const { target: i, isIntersecting: on } of l) if (on && !i.src) { i.src = URL.createObjectURL(new Blob([MOP.flags[i.dataset.c]], { type: 'image/svg+xml' })); eye.unobserve(i); } }, { root: $('flags'), rootMargin: '300px' });
  const finder = codes.map(c => { const b = document.createElement('button'), i = new Image(), t = document.createElement('span'); b.type = 'button'; b.dataset.c = i.dataset.c = c; i.alt = ''; t.textContent = title(c); b.append(i, t); b.onclick = () => pick(c); eye.observe(i); return { c, b, words: [title(c), en(c), c, ...(c.includes('-') ? [] : other.map(f => f(c))), ...(ALSO[c] || '').split(' '), ALSO[c] || ''].map(plain).filter(Boolean) }; });
  find();
  $('designs').innerHTML = [1, 2, 3].map(o => `<button type="button" data-v="${o}"><i style="background:${SWATCH[o]}"></i>${DESIGN[o]}</button>`).join('');
  $('designs').onclick = e => { const b = e.target.closest('button'); if (b) { finish(); opt = +b.dataset.v; still(); fill(); keep(); } }; $('sizes').onclick = e => { const b = e.target.closest('button'); if (b) { finish(); size = b.dataset.v; still(); fill(); keep(); } };
  $('play').onclick = play;
  (async () => {
    await Promise.all(MOP.fonts.map(async ([n, w, b]) => document.fonts.add(await new FontFace(n, bytes(b).buffer, { weight: String(w) }).load())));
    const svg = s => image('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)); Render.init({ dove: await image(MOP.dove), logos: await Promise.all(MOP.logos.map(svg)), flag: flagOf }); set = true;
    try { const m = await db.get('doc'); if (m) { await load(m, q => db.get(q.id)); $('saved').textContent = 'Saved on this computer'; } } catch (x) { console.warn('Nothing restored', x); }
    fill(); show(); document.body.dataset.ready = 1;
  })().catch(fail);
})();
