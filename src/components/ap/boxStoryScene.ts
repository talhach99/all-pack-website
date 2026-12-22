import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * 3D scene for the Enterprise page's "flat sheet to finished box" section (owner, 22 Dec 2026).
 * One die-cut sheet with hinged panels: scrolling prints it, foils it, folds it, fills it and closes the lid.
 * Loaded only when the section is close (BoxStory.tsx), so the rest of the page stays fast.
 */
export type BoxStoryParts = { section: HTMLElement; canvas: HTMLCanvasElement; intro: HTMLElement; steps: HTMLElement; items: HTMLElement[] };
export type BoxStoryText = { sample: string; lidTitle: string; lidText: string };
export type BoxStoryScene = { setName: (name: string) => void; setColor: (c: BoxColor) => void; goTo: (step: number) => void; destroy: () => void };
/** Board color, and the foil that reads best on it. */
export type BoxColor = { board: string; foil: string };
/** Where each of the five steps starts and ends in the scroll (0 to 1). */
export const CUT = [0, .2, .38, .62, .8, 1];

type G2D = CanvasRenderingContext2D;
type Tex = { tex: THREE.CanvasTexture; redraw: () => void };
type Pt = [number, number];
const GOLD = '#dcae5a', SERIF = '"Playfair Display", serif', TOP = 74;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (p: number, a: number, b: number) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
const col = (h: string) => new THREE.Color(h);
const random = (seed: number) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function mountBoxStory({ section, canvas, intro, steps, items }: BoxStoryParts, text: BoxStoryText, firstName: string, firstColor: BoxColor): BoxStoryScene {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const sans = getComputedStyle(section).fontFamily;
  let name = firstName.trim();

  /* ---------- Drawing helpers ---------- */
  /** The visitor's brand name (or the sample wording) fitted and centred in a box, on one or two lines. */
  function drawMark(g: G2D, cx: number, cy: number, w: number, h: number, fill = '#fff') {
    const txt = name || text.sample, words = txt.split(/\s+/), options = [[txt]];
    if (name || w / h < 1.75) for (let i = 1; i < words.length; i++) options.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
    g.fillStyle = fill; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `600 100px ${SERIF}`;
    let best = { k: 0, lines: [txt], up: 72, th: 72 };
    for (const lines of options) {
      const m = lines.map(t => g.measureText(t)), mw = Math.max(1, ...m.map(x => x.actualBoundingBoxLeft + x.actualBoundingBoxRight));
      const up = Math.max(...m.map(x => x.actualBoundingBoxAscent)), th = Math.max(1, up + m[m.length - 1].actualBoundingBoxDescent + 112 * (lines.length - 1));
      const k = Math.min(w / mw, h / th, h * .62 / 72);
      if (k > best.k * 1.12) best = { k, lines, up, th };
    }
    g.font = `600 ${100 * best.k}px ${SERIF}`;
    best.lines.forEach((t, i) => g.fillText(t, cx, cy + (-best.th / 2 + best.up + 112 * i) * best.k));
  }
  function canvasTex(w: number, h: number, draw: (g: G2D, w: number, h: number) => void): Tex {
    const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h);
    const tex = new THREE.CanvasTexture(c), g = c.getContext('2d') as G2D; tex.anisotropy = 8;
    const redraw = () => { g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height); tex.needsUpdate = true; };
    redraw(); return { tex, redraw };
  }
  /** Fine paper grain, so board never looks like plastic. */
  const grain = canvasTex(256, 256, g => {
    const d = g.createImageData(256, 256), r = random(7);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 118 + r() * 26; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); g.globalAlpha = .16;
    for (let i = 0; i < 420; i++) { g.strokeStyle = r() > .5 ? '#fff' : '#555'; const x = r() * 256, y = r() * 256, a = r() * 6.3, l = 4 + r() * 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.globalAlpha = 1;
  }).tex;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(3, 3);
  const board = (c: string, roughness = .7) => new THREE.MeshPhysicalMaterial({ color: col(c), roughness, bumpMap: grain, bumpScale: .5 });
  const solid = <T extends THREE.Mesh>(m: T) => { m.castShadow = m.receiveShadow = true; return m; };
  const block = (w: number, h: number, d: number, m: THREE.Material, r: number) => solid(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m));
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); return o; };

  /* ---------- Light and reflections ---------- */
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
  const room = new THREE.Scene(); room.background = col('#6d717c');
  const lamp = (x: number, y: number, z: number, w: number, h: number, k: number, c = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(0, 9, 2, 9, 5, 5); lamp(-8, 3, 4, 3, 8, 7, '#fff4e2'); lamp(8, 4, 1, 2, 9, 5, '#e6eeff'); lamp(-2.6, 1.6, 9, 5, 3.4, 5.5, '#fff6e6'); lamp(4.2, 1.2, 8, 2.4, 5, 3.4); lamp(0, -7, 0, 16, 16, .22); lamp(-3, 5, -8, 8, 2, 3);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(room, .025); pm.dispose();
  scene.environment = env.texture; scene.environmentIntensity = .8;
  const key = new THREE.DirectionalLight('#fff3e2', 1.9); key.position.set(-5, 9, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 14; key.shadow.bias = -.0018; key.shadow.normalBias = .045;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  const rim = new THREE.DirectionalLight('#dfe5f7', 1.5); rim.position.set(6, 5, -7); scene.add(key, key.target, rim);
  const shade = new THREE.ShadowMaterial({ opacity: 0, color: col('#2c2418') }), ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), shade);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* ---------- The die-cut sheet: one piece of board, hinged panels ---------- */
  const SW = 3.3, SD = 2.35, H = .86, TH = .032, X0 = -(SW / 2 + H), XW = SW + 2 * H, Y0 = -(SD / 2 + H), YH = SD + 2 * H + SD - 2.4 * TH + H * .82;
  const px = 330, at = (x: number, y: number): Pt => [(x - X0) * px, (y - Y0) * px], lidY = SD / 2 + H + (SD - 2.4 * TH) / 2;
  const outside = canvasTex(XW * px, YH * px, g => { // y runs down the canvas: that is how the outside is read
    drawMark(g, ...at(0, lidY), SW * .64 * px, SD * .5 * px); drawMark(g, ...at(0, -SD / 2 - H / 2), SW * .3 * px, H * .4 * px);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(...at(-SW / 2 + .17, SD / 2 + H + .15), (SW - .34) * px, (SD - .36) * px);
  });
  const inside = canvasTex(XW * px, YH * px, g => {
    g.save(); g.translate(...at(0, lidY)); g.scale(1, -1); g.fillStyle = '#fff'; g.textAlign = 'center';
    const fit = (t: string, size: number, font: (s: number) => string, y: number) => { g.font = font(size); const w = g.measureText(t).width; g.font = font(Math.min(size, size * SW * .8 * px / Math.max(1, w))); g.fillText(t, 0, y); };
    fit(text.lidTitle, px * .4, s => `600 ${s}px ${SERIF}`, -px * .02); fit(text.lidText, px * .125, s => `600 ${s}px ${sans}`, px * .3); g.restore();
  });
  const u = {
    uP: { value: 0 }, uF: { value: 0 }, uInk: { value: col(firstColor.board) }, uEdge: { value: col(firstColor.board) }, uBoard: { value: col('#ffffff') }, uIn: { value: col('#f4efe5') }, uInText: { value: col('#9c7434') }, uFoil: { value: col(firstColor.foil) },
    uOut: { value: outside.tex }, uInside: { value: inside.tex }, uB: { value: new THREE.Vector4(X0, Y0, XW, YH) },
  };
  const skin = new THREE.MeshPhysicalMaterial({ roughness: .6, bumpMap: grain, bumpScale: .4 });
  skin.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec2 flat2; varying vec2 vS; varying float vNz;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = flat2; vNz = normal.z;');
    s.fragmentShader = 'varying vec2 vS; varying float vNz; uniform float uP,uF; uniform vec3 uEdge,uInk,uBoard,uIn,uInText,uFoil; uniform sampler2D uOut,uInside; uniform vec4 uB; float gF=0.;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `
        vec2 q = vec2((vS.x-uB.x)/uB.z, 1.-(vS.y-uB.y)/uB.w);
        float outer = step(vNz,-.5), inner = step(.5,vNz);
        float wet = smoothstep(0.,.004, uP*1.02 - (1.-q.y));
        gF = outer * texture2D(uOut,q).r * smoothstep(0.,.05, uF*1.1 - (q.x*.8+(1.-q.y)*.25));
        vec3 oc = mix(uBoard,uInk,wet), ic = mix(uIn,uInText,texture2D(uInside,q).r), ec = mix(uBoard*.8,uEdge,step(.5,uP));
        diffuseColor.rgb = mix(ec*(1.-outer-inner) + oc*outer + ic*inner, uFoil, gF);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += uFoil*gF*.24;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.8,.6,outer), .2, gF);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gF;');
  };
  const paint = (c: BoxColor) => { u.uInk.value.set(c.board); u.uFoil.value.set(c.foil); u.uEdge.value.set(c.board).multiplyScalar(u.uInk.value.r > .5 ? .8 : 1.35); }; paint(firstColor); // cut edges: a touch lighter on dark board, darker on ivory
  const root = new THREE.Group(), hinges: Record<string, { g: THREE.Group; axis: 'x' | 'y'; sign: number }> = {};
  const panel = (parent: THREE.Object3D, id: string, hx: number, hy: number, pts: Pt[], ax: number, ay: number, axis: 'x' | 'y', sign: number) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => { if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: false }), p = geo.attributes.position, uv = geo.attributes.uv, f = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { f[i * 2] = p.getX(i) + ax; f[i * 2 + 1] = p.getY(i) + ay; uv.setXY(i, f[i * 2] * .4, f[i * 2 + 1] * .4); }
    geo.setAttribute('flat2', new THREE.BufferAttribute(f, 2));
    const g = new THREE.Group(); g.position.set(hx, hy, 0); g.add(solid(new THREE.Mesh(geo, skin))); parent.add(g); hinges[id] = { g, axis, sign }; return g;
  };
  const w = SW / 2, d = SD / 2, sd = d - 2.2 * TH, e = d - 1.03 * TH, lw = w - 1.06 * TH, ld = SD - 1.12 * TH;
  const base = panel(root, 'base', 0, 0, [[-w, -d], [w, -d], [w, d], [-w, d]], 0, 0, 'x', 0);
  panel(base, 'front', 0, -d, [[-w, 0], [-w, -H + .05], [-w + .05, -H], [w - .05, -H], [w, -H + .05], [w, 0]], 0, -d, 'x', -1);
  const back = panel(base, 'back', 0, d, [[-w, 0], [w, 0], [w, H - .003], [-w, H - .003]], 0, d, 'x', 1);
  for (const s of [1, -1]) {
    const side = panel(base, `side${s}`, s * w, 0, [[0, -e], [s * H, -e], [s * H, e], [0, e]], s * w, 0, 'y', -s), a = .05, b = H - .07, l = .72;
    for (const v of [-1, 1]) panel(side, `dust${s}${v}`, 0, v * sd, [[s * a, 0], [s * (a + .06), v * l], [s * (b - .16), v * l], [s * b, v * (l - .22)], [s * b, 0]], s * w, v * sd, 'x', v);
  }
  const lid = panel(back, 'lid', 0, H, [[-lw, 0], [lw, 0], [lw, ld], [-lw, ld]], 0, d + H, 'x', 1);
  panel(lid, 'tuck', 0, ld, [[-lw + .07, 0], [lw - .07, 0], [lw - .1, H * .6], [lw - .32, H * .82], [-lw + .32, H * .82], [-lw + .1, H * .6]], 0, d + H + ld, 'x', 1);
  for (const s of [1, -1]) panel(lid, `ear${s}`, s * lw, 0, [[0, .12], [s * H * .55, .2], [s * H * .74, .5], [s * H * .74, ld - .7], [s * H * .55, ld - .25], [0, ld - .16]], s * lw, d + H, 'y', -s);
  const fold = (k: number, ...ids: string[]) => ids.forEach(id => { const { g, axis, sign } = hinges[id]; g.rotation[axis] = sign * k * Math.PI / 2; });

  /* ---------- What goes inside ---------- */
  const goods = new THREE.Group(), marks: Tex[] = [];
  const foil = (fw: number, fh: number) => {
    const t = canvasTex(fw * 520, fh * 520, (g, W, V) => drawMark(g, W / 2, V / 2, W * .96, V * .96)); marks.push(t);
    return new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshPhysicalMaterial({ color: col(GOLD), emissive: col(GOLD).multiplyScalar(.2), alphaMap: t.tex, transparent: true, depthWrite: false, metalness: 1, roughness: .26, envMapIntensity: 1.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  };
  const item = (x: number, y: number, z: number, ry: number, rx: number, ...parts: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...parts); goods.add(put(g, x, y, z, rx, ry)); };
  const DOWN = -Math.PI / 2, black = board('#19191d', .62), ivory = board('#e6dac3', .72), white = board('#fbf8f1', .9);
  { // tissue paper: soft folds, higher along the walls so the kit sits in a nest
    const W = SW - .12, D = SD - .12, pg = new THREE.PlaneGeometry(W, D, 90, 64), p = pg.attributes.position, waves = [[2.1, 1.3, .4, .5], [-1.7, 2.6, 1.9, .3], [4.3, -2.2, 3.1, .2], [-3.4, -4.9, .7, .14]];
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), r = clamp((Math.max(Math.abs(x) / (W / 2), Math.abs(y) / (D / 2)) - .8) / .2);
      p.setZ(k, .22 + waves.reduce((v, [a, b, c, m]) => v + m * (1 - Math.abs(Math.sin(x * a + y * b + c + Math.sin(y * 1.7 + x) * .5))), 0) * (.045 + .2 * r) + r * .07);
    }
    pg.computeVertexNormals(); const m = board('#f8f2e6', .95); m.side = THREE.DoubleSide; goods.add(put(solid(new THREE.Mesh(pg, m)), 0, 0, 0, DOWN));
  }
  item(-1, .27, -.47, .06, 0, put(block(.84, .2, .84, black, .02), 0, .1, 0), put(block(.88, .19, .88, black, .02), 0, .305, 0), put(foil(.66, .46), 0, .402, 0, DOWN)); // small rigid box
  item(1, .27, -.5, -.05, 0, put(block(1.02, .21, .8, ivory, .014), 0, .105, 0), put(block(1, .012, .78, ivory, .005), 0, .216, 0), put(foil(.7, .46), 0, .224, 0, DOWN)); // mailer
  { // stand-up pouch, lying back on the tissue
    const PW = .8, PL = 1.42, pg = new THREE.PlaneGeometry(PW, PL, 40, 60), p = pg.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) / (PW / 2), v = p.getY(k) / PL + .5, len = Math.min(1, Math.max(0, (.84 - v) / .3)) * Math.min(1, (v + .02) / .12); p.setZ(k, .19 * Math.max(0, 1 - x ** 4) ** .6 * Math.sin(len * Math.PI / 2) + (Math.abs(v - .86) < .008 ? .012 : 0)); }
    pg.computeVertexNormals(); const film = new THREE.MeshPhysicalMaterial({ color: col('#121d4a'), roughness: .46, side: THREE.DoubleSide, bumpMap: grain, bumpScale: .15 });
    item(0, .34, 0, .02, .07, put(solid(new THREE.Mesh(pg, film)), 0, 0, 0, DOWN), put(foil(.58, .44), 0, .2, .12, DOWN));
  }
  { // sticker sheet
    const t = canvasTex(620, 560, (g, W, V) => {
      g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, W, V); g.lineWidth = 2.5;
      for (let k = 0; k < 9; k++) { const x = W * (.19 + (k % 3) * .31), y = V * (.19 + Math.floor(k / 3) * .31), dark = k % 2 === 0; g.beginPath(); g.arc(x, y, 76, 0, 7); g.fillStyle = dark ? '#17265f' : '#efe5d0'; g.fill(); g.strokeStyle = '#c39a4e'; g.beginPath(); g.arc(x, y, 66, 0, 7); g.stroke(); drawMark(g, x, y, 100, 72, dark ? '#e6c27c' : '#17265f'); }
    });
    t.tex.colorSpace = THREE.SRGBColorSpace; marks.push(t); const top = new THREE.Mesh(new THREE.PlaneGeometry(.97, .85), new THREE.MeshStandardMaterial({ map: t.tex, roughness: .55 })); top.receiveShadow = true;
    item(1, .345, .52, -.06, .05, block(.98, .012, .86, white, .004), put(top, 0, .008, 0, DOWN));
  }
  item(-1, .3, .56, .07, 0, ...Array.from({ length: 8 }, (_, k) => put(block(.86, .017, .5, k % 2 ? black : white, .003), (k * 37 % 5 - 2) * .003, .01 + k * .019, (k * 23 % 5 - 2) * .003)), put(foil(.62, .37), 0, .153, 0, DOWN)); // business cards

  /* ---------- Scroll drives everything ---------- */
  const holder = new THREE.Group(), turn = new THREE.Group(); holder.add(root); turn.add(holder, goods); scene.add(turn);
  const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  let W = 0, V = 0, p = -1, dirty = true, on = false, frame = 0;
  function pose() {
    const phone = W < 860, box = canvas.getBoundingClientRect(), gapTop = intro.getBoundingClientRect().bottom - box.top + 22, gapEnd = steps.getBoundingClientRect().top - box.top - 12;
    const lay = seg(p, .38, .5), open = seg(p, .48, .6) * (1 - seg(p, .86, .97)), look = seg(p, .6, .72) * (1 - seg(p, .86, .97));
    u.uP.value = clamp(.24 + .76 * p / .18); // starts partly printed, so the sheet is easy to see on the light background
    u.uF.value = seg(p, .21, .36);
    fold(seg(p, .46, .56), 'side1', 'side-1', 'back'); fold(seg(p, .48, .57), 'dust11', 'dust1-1', 'dust-11', 'dust-1-1'); fold(seg(p, .53, .62), 'front');
    fold(p < .84 ? -.1 * seg(p, .5, .6) : mix(-.1, 1, seg(p, .84, .95)), 'lid'); fold(seg(p, .55, .62) * .94 + .06 * seg(p, .9, .95), 'tuck', 'ear1', 'ear-1');
    holder.quaternion.slerpQuaternions(qa, qb, lay); holder.position.set(0, mix(1.05 + (Y0 + YH / 2) * .56, 0, lay), 0); holder.scale.setScalar(mix(.56, 1, lay));
    turn.rotation.y = mix(.38 * Math.sin(p * 9 - .3), -.52, lay) - seg(p, .84, 1) * .28; goods.visible = p > .6; goods.position.y = TH + (1 - seg(p, .63, .76)) * 5.4; shade.opacity = .2 * lay;
    // phones: the box fills the space between the buttons and the steps; computers: it stands to the right of the heading
    const tilt = mix(.06, .6, lay) + .2 * look, cy = mix(1.05, .62, lay) + open * .58, space = phone ? Math.max(130, gapEnd - gapTop) : V * .68, mid = phone ? (gapTop + gapEnd) / 2 : V * .4;
    const tall = mix(4.3, phone ? 3 : 4.05, lay) + open * (phone ? 2.1 : 1.2) + seg(p, .47, .54) * (1 - seg(p, .57, .66)) * (phone ? 1.6 : .8), wide = mix(3, phone ? 4.7 : 5.2, lay);
    const dist = Math.max(tall * V / (.536 * space), wide / (.536 * cam.aspect * (phone ? 1 : .56)));
    cam.position.set(0, cy + Math.sin(tilt) * dist, Math.cos(tilt) * dist); cam.lookAt(0, cy, 0); cam.setViewOffset(W, V, phone ? 0 : -W * .19, V / 2 - mid, W, V);
    items.forEach((li, i) => { li.style.setProperty('--p', String(clamp((p - CUT[i]) / (CUT[i + 1] - CUT[i])))); li.toggleAttribute('data-on', p >= CUT[i] && (p < CUT[i + 1] || i === 4)); });
  }
  function loop() {
    if (!on) return; frame = requestAnimationFrame(loop);
    const b = section.getBoundingClientRect(), want = clamp((TOP - b.top) / Math.max(1, b.height - V)), was = p;
    p = p < 0 || still || Math.abs(want - p) < 1e-4 ? want : p + (want - p) * .14;
    if (p === was && !dirty) return; dirty = false; pose(); renderer.render(scene, cam);
  }
  const size = () => { const b = canvas.getBoundingClientRect(); if (!b.width || !b.height) return; W = b.width; V = b.height; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(W, V, false); cam.aspect = W / V; cam.updateProjectionMatrix(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(canvas); ro.observe(intro); size();
  const io = new IntersectionObserver(([x]) => { const was = on; on = x.isIntersecting; if (on && !was) frame = requestAnimationFrame(loop); }, { rootMargin: '120px' }); io.observe(canvas);

  return {
    setName(n) { name = n.trim(); outside.redraw(); marks.forEach(m => m.redraw()); dirty = true; },
    setColor(c) { paint(c); dirty = true; },
    goTo(i) { const b = section.getBoundingClientRect(); scrollTo({ top: b.top + scrollY - TOP + (b.height - V) * mix(CUT[i], CUT[i + 1], .82), behavior: still ? 'auto' : 'smooth' }); },
    destroy() {
      on = false; cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); env.dispose(); grain.dispose(); outside.tex.dispose(); inside.tex.dispose(); marks.forEach(m => m.tex.dispose());
      scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose()); } });
      renderer.dispose();
    },
  };
}
