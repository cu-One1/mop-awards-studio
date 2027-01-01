/* Draws the three approved designs, still or at any moment of the animation.
   All measurements are the approved artwork's own (1080 px wide, 1440 px high original). */
const Render = (() => {
  const FPS = 30, RATE = 1.4, FRAMES = { 1: 214, 2: 214, 3: 234 };
  const T0 = { 1: { banner: 1.9, name: 2.7, country: 4.2, header: 4.9 }, 3: { banner: 1.9, name: 2.7, stitch: 4.4, country: 5.6, header: 6.3 } }; T0[2] = T0[1];
  const LOOK = {
    1: { bg: '#0094b4', low: '#ecfbfa', name: '#0094b4', head: '#fff', shape: '#82e6de', path: 'M536.5 837.1 727.3 536.4 563.1 221.3 208 206.9 17.2 507.7 181.5 822.8Z', dove: [656.0877, 797.8543, 503.2055, 469.6584, 1], logos: 0 },
    2: { bg: '#4d006e', low: '#ffeeff', name: '#ff5655', head: '#fff', shape: '#ff5655', path: 'M1184.4 499.6C1097 266.6 837.6 148.4 604.8 235.6 372 322.9 254.1 582.4 341.4 815.4Z', dove: [709.3796, 797.8543, 503.2055, 469.6584, 1], logos: 0 },
    3: { bg: '#fff3ec', low: '#fff3ec', name: '#0094b4', head: '#0094b4', shape: '#82e6de', path: 'M178.5 578.6 342.7 893.7 697.7 908.1 888.6 607.3 724.4 292.2 369.3 277.9Z', dove: [587.7544, 170.5423, 402.2774, 375.4589, -1], logos: 1 }
  };
  const HX = [[178.5, 578.6], [342.7, 893.7], [697.7, 908.1], [888.6, 607.3], [724.4, 292.2], [369.3, 277.9]];
  const GT = '700 {}px "GT Planar","Noto Sans","Noto Sans Arabic",sans-serif', GTI = '700 {}px "GT Planar Italic","Noto Sans","Noto Sans Arabic",sans-serif',
    NR = '400 {}px "Noto Sans","Noto Sans Arabic",sans-serif', NL = '300 {}px "Noto Sans","Noto Sans Arabic",sans-serif', IN = '400 {}px Inter,"Noto Sans","Noto Sans Arabic",sans-serif';
  const ZIG = []; for (let i = 0; i < 15; i++) { const x = 437.003 + 205.9085 * i / 14; ZIG.push([x, 1139.5772], [x + 14.708, 1124.8432]); }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const M = mk(8, 8).getContext('2d'), rtl = s => /^[^A-Za-z\u00c0-\u052f]*[\u0590-\u08ff\ufb1d-\ufefc]/.test(s);
  const width = (f, s, t) => { M.font = f.replace('{}', 100); M.fontKerning = 'none'; return M.measureText(t).width * s / 100; };
  const real = (f, s, t) => { M.font = f.replace('{}', 100); M.fontKerning = 'normal'; return M.measureText(t).width * s / 100; };
  const text = (x, X, Y, s, f, c, t, a = 'left') => { x.font = f.replace('{}', s); x.fillStyle = c; x.textAlign = a; x.direction = rtl(t) ? 'rtl' : 'ltr'; x.fillText(t, X, Y); };
  // easing: cubic-bezier(.42,0,.22,1)
  const EX = [], EY = []; for (let i = 0; i <= 2000; i++) { const u = i / 2000, v = 1 - u; EX.push(3 * v * v * u * .42 + 3 * v * u * u * .22 + u ** 3); EY.push(3 * v * u * u + u ** 3); }
  const E = p => { if (p <= 0) return 0; if (p >= 1) return 1; let a = 0, b = 2000; while (b - a > 1) { const m = a + b >> 1; EX[m] > p ? b = m : a = m; } return EY[a] + (EY[b] - EY[a]) * (p - EX[a]) / (EX[b] - EX[a]); };
  const ss = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  let res = null;                      // {dove:Image, logos:[Image], flag(cc):Image}
  // ---- living dove: head, wings and tail turn a few degrees round their own joints
  const FS = `#version 300 es
precision highp float; uniform sampler2D im; uniform vec4 box; uniform float t,flip,k,live; uniform vec2 org; uniform float H; out vec4 o;
float ss(float v,float a,float b){float t=clamp((v-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
vec4 px(ivec2 p){return p.x<0||p.y<0||p.x>=330||p.y>=308?vec4(0):texelFetch(im,p,0);}
float w(float x){x=abs(x);return x<1.?1.25*x*x*x-2.25*x*x+1.:x<2.?-.75*(x*x*x-5.*x*x+8.*x-4.):0.;}
vec2 turn(vec2 P,vec2 c,float w,float a,float fr,float ph,float lag){float v=6.283185307*t*fr/5.+ph-lag*w;float th=radians(a)*w*(sin(v)+(fr==.5?.35*sin(2.*v):0.));float C=cos(th),S=sin(th);vec2 u=P-c;return vec2(u.x*C+u.y*S-u.x,-u.x*S+u.y*C-u.y);}
void main(){vec2 q=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/k+org;float X=(q.x-box.x)*330./box.z,Y=(q.y-box.y)*308./box.w;if(flip<0.)X=330.-X;vec2 P=vec2(X,Y),d=vec2(0);
if(live>0.){d+=turn(P,vec2(150,168),ss((X-150.)*.75-(Y-168.)*.65,25.,205.),-8.5,1.,0.,.9);
d+=turn(P,vec2(106,180),ss(-(X-106.)*.9-(Y-180.)*.35,0.,36.)*ss(Y,98.,132.),-6.,.5,.5,0.);
d+=turn(P,vec2(232,245),ss((X-232.)*.8+(Y-245.)*.6,0.,80.),3.,1.,-.8,.5);d.y+=3.2*sin(6.283185307*t/5.+.6);}
vec2 s=P+d-.5,f=fract(s);ivec2 i=ivec2(floor(s));vec4 c=vec4(0);for(int y=-1;y<3;y++)for(int x=-1;x<3;x++)c+=px(i+ivec2(x,y))*w(float(x)-f.x)*w(float(y)-f.y);c.a=clamp(c.a,0.,1.);o=clamp(c,vec4(0),vec4(c.a));}`;
  let gl, U, tried;
  function doveGL(w, h) {
    if (!tried) {
      tried = 1; const c = mk(w, h); gl = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) return null;
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); gl = null; return null; }
      gl.useProgram(p); U = n => gl.getUniformLocation(p, n); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, res.dove);
      for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
      c.addEventListener('webglcontextlost', () => { gl = null; tried = 0; });
    }
    if (gl && (gl.canvas.width !== w || gl.canvas.height !== h)) { gl.canvas.width = w; gl.canvas.height = h; }
    return gl;
  }
  function dove(x, d, t, H, k, a) {
    if (a <= 0) return; const [X, Y, w, h, f] = d, g = 70, x0 = Math.max(0, Math.floor(X - g)), y0 = Math.max(0, Math.floor(Y - g)), x1 = Math.min(1080, Math.ceil(X + w + g)), y1 = Math.min(H, Math.ceil(Y + h + g)), W = Math.round((x1 - x0) * k), Q = Math.round((y1 - y0) * k);
    x.save(); x.globalAlpha = a;
    if (doveGL(W, Q)) { gl.viewport(0, 0, W, Q); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(U('box'), X, Y, w, h); gl.uniform1f(U('t'), t || 0); gl.uniform1f(U('live'), t == null ? 0 : 1); gl.uniform1f(U('flip'), f); gl.uniform1f(U('k'), k); gl.uniform1f(U('H'), Q); gl.uniform2f(U('org'), x0, y0); gl.drawArrays(gl.TRIANGLES, 0, 3); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(gl.canvas, Math.round(x0 * k), Math.round(y0 * k)); }
    else { if (f < 0) { x.translate(2 * X + w, 0); x.scale(-1, 1); } x.drawImage(res.dove, X, Y, w, h); }
    x.restore();
  }

  // ---- where everything sits
  function layout(S, o, size) {
    const st = size === '9x16', H = st ? 1920 : 1350, k = st ? 1 : .9287, Y = st ? 190 : 0, L = LOOK[o], sh = o === 3, d = L.dove.slice();
    const G = { H, k, Y, up: st ? [1, 0, 190] : [k, 540 * (1 - k), 0], sp: 883.8 * k + Y, bn: st ? 190 : -63, nm: st ? 190 : -67, co: st ? 190 : -78, lg: st ? 190 : -90, hd: st ? 190 : -18, sh, L };
    if (sh) { d[0] = 540 + (d[0] - 540) * k; d[1] = d[1] * k + Y; d[2] *= k; d[3] *= k; } else d[1] += st ? 190 : -72;
    let ln = S.name.split('\n').map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean); if (!ln.length) ln = [' '];
    if (ln.length === 1) { const w = ln[0].split(' '); if (w.length > 1) { let b = 1e9, r; for (let i = 1; i < w.length; i++) { const c = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(...c.map(t => width(GT, 1, t))); if (m < b - 1e-3) { b = m; r = c; } } ln = r; } }
    const wide = Math.max(...ln.map(t => width(GT, 1, t))) || 1; let fs = Math.min([0, 82.35, 82.35, 62][o], [0, 600, 602, 720][o] / wide); if (ln.length > 2) fs = Math.min(fs, (sh ? 105 : 140) / ((ln.length - 1) * 1.12));
    const ar = ln.some(rtl); if (ar) fs *= .84; const lead = fs * (fs > 70 ? 1 : 1.12) * (ar ? 1.08 : 1), mid = (sh ? 1046.9 : 1091) + G.nm - (ar ? (sh ? 12 : 24) : 0); if (o === 1 && wide * fs > 500) d[0] += Math.min(62, wide * fs - 500);
    G.dove = d; G.fs = fs; G.words = [];
    ln.forEach((t, i) => {
      const y = mid + (i - (ln.length - 1) / 2) * lead, W = real(GT, fs, t), x0 = sh ? 540 - W / 2 : 90, r = rtl(t), ws = t.split(' '); let done = '';
      for (const w of ws) { const a = real(GT, fs, done), b = real(GT, fs, done + w); G.words.push({ t: w, x: r ? x0 + W - b : x0 + a, w: b - a, y }); done += w + ' '; }
    });
    M.font = GT.replace('{}', 100); const m = M.measureText(ln[0]); G.cap = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * fs / 100 * .86;
    return G;
  }
  // ---- the person: automatic size and position from the face, then the user's own nudge
  function place(S, o) {
    const p = S.photo, c = o === 3, adj = c ? S.adj.c : S.adj.a, f = (p.fit || (p.fit = {}))[c ? 'c' : 'a'] || (p.fit[c ? 'c' : 'a'] = auto(p, c)); const z = f.s * adj.z, cx = 540, cy = 560;
    return { s: z, x: cx + (f.x - cx) * adj.z + adj.x, y: cy + (f.y - cy) * adj.z + adj.y, base: f.s };
  }
  function auto(p, c) {
    const k = 300 / Math.max(p.w, p.h), w = Math.round(p.w * k), h = Math.round(p.h * k), q = mk(w, h), x = q.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(p.mask, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data;
    const on = (i, j) => d[4 * (j * w + i) + 3] > 127; let x0 = w, x1 = 0, y0 = h, y1 = 0; const row = []; for (let j = 0; j < h; j++) { let a = w, b = -1; for (let i = 0; i < w; i++) if (on(i, j)) { if (i < a) a = i; b = i; } row.push([a, b]); if (b >= 0) { x0 = Math.min(x0, a); x1 = Math.max(x1, b + 1); y0 = Math.min(y0, j); y1 = j + 1; } }
    if (x1 <= x0) { x0 = y0 = 0; x1 = w; y1 = h; } [x0, y0, x1, y1] = [x0, y0, x1, y1].map(v => v / k); const F = p.faces || [], bot = c ? 905 : 890; let s, X, Y;
    if (F.length === 1) {
      const f = F[0], a = Math.round((f.x + f.w * .2) * k), b = Math.round((f.x + f.w * .8) * k); let top = Math.round(f.y * k); while (top > 0) { let n = 0; for (let i = a; i <= b; i++) n += on(Math.min(w - 1, i), top - 1); if (!n) break; top--; } top /= k;
      const hh = Math.min(f.h * 1.75, (f.y + f.h - top) * 1.06), [hd, tp, cx] = c ? [250, 184, 533] : [300, 122, 540]; s = hd / hh; if ((y1 - top) * s < bot - tp) s = Math.min(s * 1.3, (bot - tp) / (y1 - top));
      const hc = f.x + f.w / 2, e = row.filter((r, j) => j / k > f.y + f.h * 1.6 && j / k < top + (884 - tp) / s && r[1] >= 0).map(r => (r[0] + r[1]) / 2 / k).sort((a, b) => a - b), bc = e.length ? e[e.length >> 1] : hc; X = cx - (hc * .6 + bc * .4) * s; Y = Math.max(tp - top * s, Math.min(bot - y1 * s, tp + 90 - top * s));
    } else {
      const g = F.length > 2, W = c ? (g ? 750 : F.length ? 643 : 520) : F.length ? 911 : 640, tp = c ? 190 : 122; s = W / (x1 - x0); X = (c ? 533 : 540) - (x0 + x1) / 2 * s; const b = c && g ? 862 : bot; if (g) { s = Math.min(s, (b - tp) / (y1 - y0)); X = (c ? 533 : 540) - (x0 + x1) / 2 * s; Y = b - y1 * s; } else { if ((y1 - y0) * s < b - tp) { const n = Math.min(s * 1.15, (b - tp) / (y1 - y0)); s = n; X = (c ? 533 : 540) - (x0 + x1) / 2 * s; } Y = Math.max(tp - y0 * s, b - y1 * s); }
    }
    return { s, x: X, y: Y };
  }
  const hexagon = (x, wide) => HX.forEach(([a, b], i) => { if (wide) { a = 533.5 + (a - 533.5) * 1.35; b = 908 + (b - 908) * .8; } i ? x.lineTo(a, b) : x.moveTo(a, b); });
  function person(x, S, o, G) {
    const p = S.photo, sh = o === 3, wide = sh && S.adj.c.wide; x.save(); x.translate(G.up[1], G.up[2]); x.scale(G.up[0], G.up[0]);
    if (sh) {
      x.save(); x.beginPath(); hexagon(x, wide); x.closePath(); x.clip(); x.fillStyle = LOOK[3].shape; x.fillRect(0, 0, 1080, 1000);
      if (p && p.src && S.adj.c.bg === 'photo') { const q = place(S, 3), w = p.w * q.s, h = p.h * q.s, t = p.tiny || (p.tiny = (() => { const c = mk(24, 24 * p.h / p.w); const y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(p.src, 0, 0, c.width, c.height); return c; })()), L = [q.x, q.y, q.x + w, q.y + h];
        if (L[0] > 30 || L[1] > 150 || L[2] < 1040 || L[3] < 930) { const X0 = Math.min(30, L[0]), Y0 = Math.min(150, L[1]), X1 = Math.max(1040, L[2]), Y1 = Math.max(930, L[3]); if (L[0] > X0) x.drawImage(t, 0, 0, 1, t.height, X0, L[1], L[0] - X0 + 2, h); if (L[2] < X1) x.drawImage(t, t.width - 1, 0, 1, t.height, L[2] - 2, L[1], X1 - L[2] + 2, h); if (L[1] > Y0) x.drawImage(t, 0, 0, t.width, 1, X0, Y0, X1 - X0, L[1] - Y0 + 2); if (L[3] < Y1) x.drawImage(t, 0, t.height - 1, t.width, 1, X0, L[3] - 2, X1 - X0, Y1 - L[3] + 2); }
        x.drawImage(p.src, q.x, q.y, w, h); }
      x.restore(); x.beginPath(); hexagon(x, wide); x.closePath(); { const q = S.adj.c.pop; x.moveTo(-200, q); x.lineTo(1280, q); x.lineTo(1280, -300); x.lineTo(-200, -300); x.closePath(); } x.clip();
    } else { x.beginPath(); x.rect(-200, -400, 1480, 1283.8); x.clip(); }
    if (p) { const q = place(S, o); x.drawImage(p.cut, q.x, q.y, p.w * q.s, p.h * q.s); }
    else { x.fillStyle = sh ? '#0094b4' : o === 1 ? '#ecfbfa' : '#ff8dff'; x.beginPath(); const c = sh ? 533 : 540, y = sh ? 190 : 150; x.ellipse(c, y + 135, 104, 134, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(c - 290, 960); x.bezierCurveTo(c - 290, y + 330, c - 130, y + 310, c, y + 310); x.bezierCurveTo(c + 130, y + 310, c + 290, y + 330, c + 290, 960); x.fill(); }
    x.restore();
  }
  const flagW = (S, h) => { const f = S.flag || res.flag(S.cc); return f && f.width && f.height ? h * Math.min(2.6, f.width / f.height) : h * 1.5; };      // every flag keeps its official proportions
  function flag(x, S, X, Y, w, h) { const f = S.flag || res.flag(S.cc); if (f) x.drawImage(f, X, Y, w, h); else { x.fillStyle = '#c9ced3'; x.fillRect(X, Y, w, h); text(x, X + w / 2, Y + h * .62, h * .34, IN, '#4d006e', 'FLAG', 'center'); } }
  // "Country | Category": the flag, the boxes and both texts are placed from the length of the words
  function line(S, G) {
    const A = S.country, B = S.category, sep = B ? ' | ' : '', f = A + sep, r = rtl(A); let g;
    if (!G.sh) g = { flag: [89.3, 1168.8 + G.co, flagW(S, 37.2), 37.2], X: 89.3, y: 1256.2 + G.co, s: Math.min(35.09, 35.09 * 820 / (width(NR, 35.09, f) + width(NL, 35.09, B))) };
    else {
      const fw = flagW(S, 56.9), w = width(NR, 26.03, f) + width(NL, 26.03, B), sc = Math.min(1, (870 - fw) / w), bw = Math.max(70, w * sc + 45.5), tot = bw + fw + 24.4, X = 540 - tot / 2, Y = 1167.3 + G.co;
      g = { box: [X, Y, tot, 73], flag: [X + 10, Y + 8, fw, 56.9], plate: [X + fw + 14.4, Y + 8, bw, 56.9], X: X + fw + 37.2, y: Y + 45.4, s: 26.03 * sc };
    }
    const w1 = real(NR, g.s, f), wa = real(NR, g.s, A), w2 = real(NL, g.s, B); g.r = r; g.end = g.X + w1 + w2;
    g.country = { x: r ? g.X + w2 + w1 - wa : g.X, w: wa }; g.category = { x: r ? g.X : g.X + w1, w: w2 }; g.sep = g.X + w2; return g;
  }
  function pair(x, g, c, A, B) {
    const { y, s } = g, sep = B ? ' | ' : '';
    if (g.r) { text(x, g.category.x, y, s, NL, c, B); text(x, g.sep, y, s, NR, c, sep); text(x, g.country.x, y, s, NR, c, A); } else { text(x, g.X, y, s, NR, c, A + sep); text(x, g.category.x, y, s, NL, c, B); }
  }
  // the two lines at the top: each pair shares the width, so long text gets smaller instead of colliding
  function heads(C, G) {
    const y = 87.9 + G.hd, o = {}; for (const [l, r, d] of [['h1', 'h3', 0], ['h2', 'h4', 22]]) { const a = real(IN, 15, C[l]), b = real(IN, 15, C[r]), s = 15 * Math.min(1, 849 / (a + b || 1)); o[l] = { x: 100, y: y + d, s, a: 'left', w: a * s / 15 }; o[r] = { x: 979, y: y + d, s, a: 'right', w: b * s / 15 }; } return o;
  }
  function nsoBox(C, G) { const n = C.nso, Y = 1345 + G.lg; if (!n) return [799, Y - 36, 180, 72]; const k = Math.min(300 / n.width, 76 / n.height), w = n.width * k, h = n.height * k; return [979 - w, Y - h / 2, w, h]; }
  // ---- where each part that can be edited is: rect = [x, y, w, h], run = one piece of text and where it starts in what was typed
  function spots(S, C, o, G) {
    const g = line(S, G), H = heads(C, G), u = G.up, out = {}, m = [...S.name.matchAll(/\S+/g)], one = (t, x, w, y, s, f) => [{ i: 0, t, x, w, y, s, f, r: rtl(t) }];
    const put = (k, runs, rect) => out[k] = { runs, rect }, X0 = Math.min(...G.words.map(w => w.x)), X1 = Math.max(...G.words.map(w => w.x + w.w)), Y0 = G.words[0].y, Y1 = G.words.at(-1).y;
    put('name', G.words.map((w, i) => ({ i: m[i]?.index || 0, t: w.t, x: w.x, w: w.w, y: w.y, s: G.fs, f: GT, r: rtl(w.t) })), [X0 - 12, Y0 - G.fs * .88, X1 - X0 + 24, Y1 - Y0 + G.fs * 1.16]);
    const th = G.sh ? 56.9 : g.s * 1.4, ty = G.sh ? g.flag[1] : g.y - g.s * 1.05; for (const k of ['country', 'category']) put(k, one(S[k], g[k].x, g[k].w, g.y, g.s, k === 'country' ? NR : NL), [g[k].x - 6, ty, g[k].w + 12, th]);
    if (!S.category) out.category.rect = [g.end + (G.sh ? 34 : 16), ty, 170, th];
    for (const k of ['h2', 'h3', 'h4']) { const h = H[k], x = h.a === 'left' ? h.x : h.x - h.w; put(k, one(C[k], x, h.w, h.y, h.s, IN), [x - 10, h.y - (k === 'h3' ? 30 : 13), h.w + 20, k === 'h3' ? 35 : 30]); }
    out.flag = { rect: g.flag }; out.nso = { rect: nsoBox(C, G) }; out.photo = { rect: [u[1] + 220 * u[0], u[2] + 150 * u[0], 640 * u[0], 690 * u[0]] }; return out;
  }
  const caret = (runs, i) => { let n = 0; runs.forEach((r, j) => { if (r.i <= i) n = j; }); const r = runs[n], over = i - r.i - r.t.length, d = real(r.f, r.s, r.t.slice(0, i - r.i)) + (over > 0 && n === runs.length - 1 ? over * real(r.f, r.s, ' ') : 0); return { x: r.r ? r.x + r.w - d : r.x + d, y: r.y, s: r.s }; };
  const nearest = (runs, x, y) => { let best = 0, d = 1e9; for (const r of runs) for (let j = 0; j <= r.t.length; j++) { const c = caret([r], r.i + j), q = Math.abs(c.y - c.s * .35 - y) * 4 + Math.abs(c.x - x); if (q < d) { d = q; best = r.i + j; } } return best; };
  const P = {
    base(x, S, C, o, G) {
      const L = G.L; x.fillStyle = L.bg; x.fillRect(0, 0, 1080, G.H);
      if (!G.sh) { x.save(); x.translate(G.up[1], G.up[2]); x.scale(G.up[0], G.up[0]); x.fillStyle = L.shape; x.fill(new Path2D(L.path)); x.restore(); x.fillStyle = L.low; x.fillRect(0, G.sp, 1080, G.H); }
    },
    // with an NSO logo, the approved logos sit at the left margin and the NSO logo at the right margin
    logos(x, S, C, o, G) {
      const n = C.nso, b = nsoBox(C, G); if (n) x.drawImage(n, ...b);
      x.drawImage(res.logos[G.L.logos], n && G.sh ? -196 : 0, G.lg, 1080, 1440);
    },
    person,
    header(x, S, C, o, G) { const c = G.L.head; for (const [k, h] of Object.entries(heads(C, G))) text(x, h.x, h.y, h.s, IN, c, C[k], h.a); },
    banner(x, S, C, o, G) {
      const a = real(NL, 34.12, C.b1), b = real(GTI, 34.12, C.b2), g = C.b1 && C.b2 ? 11.4 : 0, dflt = C.b1 === 'MESSENGERS OF PEACE' && C.b2 === 'AWARDS', bx = 452, ex = dflt ? 0 : (69.1 + a + g + b) - 603, sc = Math.min(1, 960 / (600 + ex));
      x.save(); x.translate((G.sh ? 179.5 : 0) - (G.sh ? ex * sc / 2 + 0 : 0), G.bn); if (sc < 1) { x.translate(40.6, 880); x.scale(sc, sc); x.translate(-40.6, -880); }
      x.fillStyle = '#622599'; x.beginPath(); x.moveTo(40.6, 848.2); x.lineTo(639 + ex, 837.1); x.lineTo(640.4 + ex, 920.9); x.lineTo(42, 923); x.closePath(); x.fill(); text(x, 69.1, 894.9, 34.12, NL, '#ecfbfa', C.b1); text(x, dflt ? bx : 69.1 + a + g, 894.9, 34.12, GTI, '#fff3ec', C.b2); x.restore();
    },
    name(x, S, C, o, G) { for (const w of G.words) text(x, w.x, w.y, G.fs, GT, G.L.name, w.t), x.textAlign = 'left'; },
    country(x, S, C, o, G) {
      const g = line(S, G), [X, Y, w, h] = g.flag;
      if (!G.sh) { flag(x, S, X, Y, w, h); if (w > 37) { x.strokeStyle = 'rgba(77,0,110,.25)'; x.lineWidth = 1; x.strokeRect(X + .5, Y + .5, w - 1, h - 1); } pair(x, g, '#4d006e', S.country, S.category); return; }
      x.fillStyle = '#0094b4'; x.fillRect(...g.box); flag(x, S, X, Y, w, h); x.fillStyle = '#622599'; x.fillRect(...g.plate); pair(x, g, '#fff3ec', S.country, S.category);
    }
  };
  function stitch(x, G, q) {
    const p = Math.min(1, q); let l = [], sum = 0; for (let i = 1; i < 30; i++) { l.push(Math.hypot(ZIG[i][0] - ZIG[i - 1][0], ZIG[i][1] - ZIG[i - 1][1])); sum += l[i - 1]; }
    let t = (p * p * (3 - 2 * p) * .5 + p * .5) * sum; x.save(); x.translate(0, G.co); x.beginPath(); x.moveTo(...ZIG[0]); for (let i = 0; i < 29; i++) { const [a, b] = [ZIG[i], ZIG[i + 1]]; if (t <= l[i]) { x.lineTo(a[0] + (b[0] - a[0]) * t / l[i], a[1] + (b[1] - a[1]) * t / l[i]); break; } x.lineTo(...b); t -= l[i]; } x.strokeStyle = '#622599'; x.lineWidth = 4; x.lineJoin = 'miter'; x.miterLimit = 10; x.stroke(); x.restore();
  }
  function blur(a, W, H, s) {
    const r = Math.ceil(s * 3), g = []; let n = 0; for (let i = -r; i <= r; i++) n += g[i + r] = Math.exp(-i * i / (2 * s * s)); const t = new Float32Array(W * H), o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let i = Math.max(-r, -x); i <= r && x + i < W; i++) v += a[y * W + x + i] * g[i + r]; t[y * W + x] = v / n; }
    for (let y = 0; y < H; y++) for (let i = Math.max(-r, -y); i <= r && y + i < H; i++) { const c = g[i + r] / n, q = (y + i) * W, z = y * W; for (let x = 0; x < W; x++) o[z + x] += t[q + x] * c; } return o;
  }
  // ---- a scene keeps finished layers so that only what changed is drawn again
  class Scene {
    constructor(k = 1) { this.k = k; this.c = {}; }
    set(S, C, o, size) { this.S = S; this.C = C; this.o = o; this.size = size; const key = [S.name, o, size].join('\u0001'); if (key !== this.gk) { this.gk = key; this.G = layout(S, o, size); this.wc = null; } this.H = this.G.H; this.w = Math.round(1080 * this.k); this.h = Math.round(this.H * this.k); this.dur = FRAMES[o]; return this; }
    layer(n) {
      const { S, C, o, G, k } = this, A = S.adj, ph = S.photo, key = [this.gk, n, S.id, k, { person: () => [ph && ph.v, JSON.stringify(o === 3 ? A.c : A.a)], header: () => [C.h1, C.h2, C.h3, C.h4], banner: () => [C.b1, C.b2], country: () => [!!res.flag(S.cc), S.country, S.category, S.cc, S.flag && S.flag.src], logos: () => [C.nso && C.nso.src] }[n]?.()].join('\u0001');
      let L = this.c[n]; if (L && L.key === key) return L.c; const c = L && L.c.width === this.w && L.c.height === this.h ? L.c : mk(this.w, this.h), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.textBaseline = 'alphabetic'; x.fontKerning = 'normal';
      if (n === 'person') P.person(x, S, o, G); else P[n](x, S, C, o, G); this.c[n] = { key, c }; return c;
    }
    word(x, i, u, g) {
      const { G, k } = this, w = G.words[i], cap = G.cap * k, pad = Math.ceil(cap * .6); this.wc = this.wc || []; let W = this.wc[i];
      if (!W) { const X = Math.floor(w.x * k) - pad, Y = Math.floor((w.y - G.fs * 1.05) * k) - pad, c = mk(w.w * k + 2 * pad + 2, G.fs * 1.5 * k + 2 * pad), y = c.getContext('2d', { willReadFrequently: true }); y.setTransform(k, 0, 0, k, -X, -Y); y.fontKerning = 'normal'; text(y, w.x, w.y, G.fs, GT, G.L.name, w.t); const d = y.getImageData(0, 0, c.width, c.height), a = new Float32Array(c.width * c.height); for (let j = 0; j < a.length; j++) a[j] = d.data[4 * j + 3]; const n = parseInt(G.L.name.slice(1), 16), f = y.createImageData(c.width, c.height); for (let j = 0; j < a.length; j++) { f.data[4 * j] = n >> 16; f.data[4 * j + 1] = n >> 8 & 255; f.data[4 * j + 2] = n & 255; } W = this.wc[i] = { X, Y, c, a, f, t: mk(c.width, c.height) }; }
      const p = E(u / .8), dy = (g + .75 * cap * (1 - p)), s = .09 * cap * (1 - p); let c = W.c; if (s > .15) { const b = blur(W.a, c.width, c.height, s); for (let j = 0; j < b.length; j++) W.f.data[4 * j + 3] = b[j] + .5; W.t.getContext('2d').putImageData(W.f, 0, 0); c = W.t; }
      x.globalAlpha = E(u / .6); x.drawImage(c, W.X, W.Y + dy); x.globalAlpha = 1;
    }
    // t = seconds of finished film, or null for the still
    draw(x, sec = null) {
      const { G, o, k } = this, full = sec == null, t = full ? null : sec * RATE, put = (n, a = 1, X = 0, Y = 0) => { x.globalAlpha = a; x.drawImage(this.layer(n), X * k, Y * k); x.globalAlpha = 1; };
      x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; const bird = () => dove(x, G.dove, t, G.H, k, full ? 1 : ss(t, 0, 1.3));
      put('base'); if (o === 3) { put('logos'); bird(); put('person'); } else { put('person'); bird(); put('logos'); }
      for (const [n, t0] of Object.entries(T0[o])) {
        if (full) { n === 'stitch' ? (x.setTransform(k, 0, 0, k, 0, 0), stitch(x, G, 1), x.setTransform(1, 0, 0, 1, 0, 0)) : put(n); continue; }
        const p = (t - t0) / (n === 'stitch' ? 1.9 : 1.4); if (p <= 0) continue;
        if (n === 'name') { const u = (t - t0) / 1.4, N = G.words.length; if (u >= Math.max(1.7, (N - 1) * .167 + .85)) { put('name'); continue; } const g = .9 * G.cap * k * (1 - E(u / 1.25)); for (let i = 0; i < N; i++) if (u - i * .167 > 0) this.word(x, i, u - i * .167, g); continue; }
        if (n === 'stitch') { x.setTransform(k, 0, 0, k, 0, 0); stitch(x, G, p); x.setTransform(1, 0, 0, 1, 0, 0); continue; }
        const e = 1 - E(p); put(n, E(p / .9), n === 'banner' ? -26 * e : 0, n === 'country' ? 18 * e : 0);
      }
    }
  }
  return { Scene, spots, caret, nearest, FPS, FRAMES, init: r => res = r, place, auto, mk, rtl };
})();
