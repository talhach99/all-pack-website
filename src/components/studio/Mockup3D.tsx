'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Download, PackageOpen, Package, RotateCw, Loader2 } from 'lucide-react';
import type { StudioProduct, StudioSide, StudioFace } from '@/data/studio';
import { sideDims, renderSide, renderFinishMask, ensureFonts, stockOf, type Design } from './engine';

export const has3D = (p: StudioProduct) => p.style !== 'apparel';

/** Base surface colour and shine for the chosen material (same colours as the editor). */
function stock(material: string) {
  const st = stockOf(material);
  return { color: st.color, rough: st.rough, metal: st.metal };
}

/* ---- Realism helpers (Dec 2026): paper tooth, material texture on plain faces, corrugated edges, contact shadow ---- */
let toothImg: HTMLCanvasElement | null = null;
/** Fine random grain used as a roughness map, so light catches the board like real paper. */
function tooth(w: number, h: number): THREE.Texture {
  if (!toothImg) {
    toothImg = document.createElement('canvas'); toothImg.width = toothImg.height = 256;
    const c = toothImg.getContext('2d')!, d = c.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = 205 + Math.floor(Math.random() * 50); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    c.putImageData(d, 0, 0);
  }
  const t = new THREE.CanvasTexture(toothImg); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, w * 1.5), Math.max(1, h * 1.5)); return t;
}
const isCorrugated = (m: string) => /corrugat|flute/i.test(m);
/** Cross-section of corrugated board (the wavy layer between two liners), for the cut edges. */
function flute(len: number, base: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32;
  const c = cv.getContext('2d')!;
  c.fillStyle = base; c.fillRect(0, 0, 128, 32);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 7, 128, 18); // shadowed core
  c.strokeStyle = base; c.lineWidth = 3; c.beginPath();
  for (let x = 0; x <= 128; x += 2) { const y = 16 + Math.sin((x / 128) * Math.PI * 8) * 8; if (x) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 6, 128, 1.5); c.fillRect(0, 24.5, 128, 1.5);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(Math.max(1, len / 1.2), 1);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
}
/** Soft dark ellipse under the product, like a studio photo. */
function contactShadow(w: number, d: number): THREE.Mesh {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const c = cv.getContext('2d')!, g = c.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(20,16,10,.42)'); g.addColorStop(0.55, 'rgba(20,16,10,.16)'); g.addColorStop(1, 'rgba(20,16,10,0)');
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.45, d * 1.45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; m.renderOrder = -1; return m;
}

const TEX = 1024;
let MATERIAL = '';
async function faceMaterial(side: StudioSide | undefined, design: Design, base: { color: string; rough: number; metal?: number }, aniso: number, size?: { w: number; h: number }): Promise<THREE.MeshStandardMaterial> {
  if (!side || !design[side.name]) {
    if (!size) return new THREE.MeshStandardMaterial({ color: base.color, roughness: base.rough, metalness: base.metal ?? 0 });
    return plainSkin(size.w, size.h, base, aniso);
  }
  const sd = design[side.name], { w, h } = sideDims(side), ppi = Math.min(150, TEX / Math.max(w, h));
  const art = await renderSide(side, sd, ppi, { stock: MATERIAL });
  const map = new THREE.CanvasTexture(art); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
  const mat = new THREE.MeshStandardMaterial({ map, roughness: base.rough, metalness: base.metal ?? 0 });
  // Finishes: foil = metallic and shiny, spot UV = glossy, emboss = raised.
  const foil = await renderFinishMask(side, sd, ppi, ['gold', 'silver', 'rosegold']), uv = await renderFinishMask(side, sd, ppi, 'spotuv'), emb = await renderFinishMask(side, sd, ppi, 'emboss');
  if (foil || uv) {
    const orm = document.createElement('canvas'); orm.width = art.width; orm.height = art.height;
    const c = orm.getContext('2d')!, n = art.width * art.height, out = c.createImageData(art.width, art.height);
    const fd = foil?.getContext('2d')!.getImageData(0, 0, art.width, art.height).data, ud = uv?.getContext('2d')!.getImageData(0, 0, art.width, art.height).data;
    for (let i = 0; i < n; i++) {
      const f = fd ? fd[i * 4] / 255 : 0, u = ud ? ud[i * 4] / 255 : 0;
      out.data[i * 4 + 1] = Math.round(255 * (base.rough * (1 - f - u) + 0.22 * f + 0.06 * u)); // roughness (G)
      out.data[i * 4 + 2] = Math.round(255 * Math.max(base.metal ?? 0, f)); // metalness (B)
      out.data[i * 4 + 3] = 255;
    }
    c.putImageData(out, 0, 0);
    const t = new THREE.CanvasTexture(orm);
    mat.roughnessMap = t; mat.metalnessMap = t; mat.roughness = 1; mat.metalness = 1;
  }
  if (!foil && !uv && (base.metal ?? 0) < 0.3) mat.roughnessMap = tooth(w, h);
  if (emb) { const b = document.createElement('canvas'); b.width = emb.width; b.height = emb.height; const bc = b.getContext('2d')!; bc.filter = `blur(${Math.max(1, ppi / 60)}px)`; bc.drawImage(emb, 0, 0); mat.bumpMap = new THREE.CanvasTexture(b); mat.bumpScale = 4; }
  return mat;
}


/** A curved panel: a plane whose middle bulges out by `depth(u, v)` (u across, v from bottom 0 to top 1). */
function bulged(w: number, h: number, depth: (u: number, v: number) => number, segs = 32): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h, segs, segs), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const u = Math.min(1, Math.max(0, pos.getX(i) / w + 0.5)), v = Math.min(1, Math.max(0, pos.getY(i) / h + 0.5)); const z = depth(u, v); pos.setZ(i, Number.isFinite(z) ? z : 0); }
  g.computeVertexNormals(); return g;
}
/** Oval base that closes the bottom of a pouch or bag. */
function ovalBase(w: number, d: number, m: THREE.Material): THREE.Mesh {
  const sh = new THREE.Shape(); sh.absellipse(0, 0, w / 2, Math.max(0.01, d), 0, Math.PI * 2, false, 0);
  const o = new THREE.Mesh(new THREE.ShapeGeometry(sh, 48), m); o.rotation.x = Math.PI / 2; o.castShadow = true; return o;
}
/** Stand-up pouch: two printed film panels that bulge at the bottom, sealed edges, zip line and an oval gusset. */
async function pouch(front: StudioSide, back: StudioSide | undefined, design: Design, base: { color: string; rough: number; metal?: number }, aniso: number, w: number, h: number): Promise<THREE.Group> {
  const g = new THREE.Group(), d = w * 0.13;
  const bulge = (u: number, v: number) => d * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7) * (1 - Math.pow(v, 2.2)) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, v * 1.6 + 0.2)));
  const fm = await faceMaterial(front, design, base, aniso), bm = back ? await faceMaterial(back, design, base, aniso) : plain(base);
  fm.side = THREE.DoubleSide; bm.side = THREE.DoubleSide;
  const f = tag(new THREE.Mesh(bulged(w, h, bulge), fm), [front.name]); f.position.y = h / 2; f.castShadow = true;
  const b = tag(new THREE.Mesh(bulged(w, h, bulge), bm), [back?.name]); b.rotation.y = Math.PI; b.position.y = h / 2; b.castShadow = true;
  g.add(f, b, ovalBase(w * 0.98, d * 0.9, plain(base)));
  const seal = new THREE.MeshStandardMaterial({ color: base.color, roughness: Math.min(1, base.rough + 0.05) });
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.07, 0.03), seal); top.position.y = h - h * 0.035; g.add(top);
  for (const x of [-w / 2, w / 2]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.96, 0.03), seal); e.position.set(x, h * 0.5, 0); g.add(e); }
  const zip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.04, 0.05), new THREE.MeshStandardMaterial({ color: '#000', transparent: true, opacity: 0.12 })); zip.position.y = h * 0.86; g.add(zip);
  g.rotation.y = 0.35; return g;
}
/** Tote bag: soft canvas front and back, a shallow base and two strap handles. */
async function tote(front: StudioSide, back: StudioSide | undefined, design: Design, base: { color: string; rough: number; metal?: number }, aniso: number, w: number, h: number): Promise<THREE.Group> {
  const g = new THREE.Group(), d = w * 0.05, bh = h * 1.18; // the bag is a little taller than its print area
  const bulge = (u: number, v: number) => d * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.8) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.05))), 0.6);
  const fm = await faceMaterial(front, design, base, aniso), bm = back ? await faceMaterial(back, design, base, aniso) : plain(base);
  fm.side = THREE.DoubleSide; bm.side = THREE.DoubleSide;
  const shell = plain(base); shell.side = THREE.DoubleSide;
  const mk = (m: THREE.Material, ry: number, nm?: string) => { const p = new THREE.Mesh(bulged(w * 1.06, bh, bulge), shell); p.rotation.y = ry; p.position.y = bh / 2; p.castShadow = true; g.add(p);
    const art = tag(new THREE.Mesh(bulged(w, h, (u, v) => bulge(0.03 + u * 0.94, 0.08 + v * 0.8) + 0.004), m), [nm]); art.rotation.y = ry; art.position.y = bh * 0.08 + h / 2; g.add(art); };
  mk(fm, 0, front.name); mk(bm, Math.PI, back?.name);
  g.add(ovalBase(w * 1.04, d * 0.8, shell));
  const strap = new THREE.MeshStandardMaterial({ color: base.color, roughness: 0.98 });
  for (const z of [d * 0.5, -d * 0.5]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-w * 0.24, bh - 0.4, z), new THREE.Vector3(-w * 0.2, bh + h * 0.42, z * 1.4), new THREE.Vector3(w * 0.2, bh + h * 0.42, z * 1.4), new THREE.Vector3(w * 0.24, bh - 0.4, z)]);
    const t = new THREE.Mesh(new THREE.TubeGeometry(c, 48, Math.max(0.12, w * 0.012), 8, false), strap); t.castShadow = true; g.add(t);
  }
  g.rotation.y = 0.3; return g;
}

const plain = (base: { color: string; rough: number }) => new THREE.MeshStandardMaterial({ color: base.color, roughness: base.rough });
/** An unprinted face: the board's own colour and grain (kraft fibres, linen…) with paper tooth. */
async function plainSkin(w: number, h: number, base: { color: string; rough: number; metal?: number }, aniso: number): Promise<THREE.MeshStandardMaterial> {
  const ppi = Math.min(60, 512 / Math.max(w, h, 0.1));
  const art = await renderSide({ name: 'plain', w: String(w), h: String(h), face: 'none' }, { bg: 'none', layers: [] }, ppi, { stock: MATERIAL });
  const map = new THREE.CanvasTexture(art); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = aniso;
  const m = new THREE.MeshStandardMaterial({ map, roughness: base.rough, metalness: base.metal ?? 0 });
  if ((base.metal ?? 0) < 0.3) m.roughnessMap = tooth(w, h);
  return m;
}

/** Realistic 3D mockup: drag to turn, scroll or pinch to zoom, open the lid, download a picture. */
/** Which printed side each material slot of a mesh shows (for click-to-edit). */
const tag = <O extends THREE.Object3D>(o: O, names: (string | undefined)[]) => { o.userData.sides = names; return o; };

export function Mockup3D({ product, sides, design, material, height = 460, onPick }: { product: StudioProduct; sides: StudioSide[]; design: Design; material: string; height?: number; onPick?: (side: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const pickRef = useRef(onPick); pickRef.current = onPick;
  const [hover, setHover] = useState<{ name: string; x: number; y: number } | null>(null);
  const api = useRef<{ snap: () => string; toggleLid: () => void; spin: (on: boolean) => void } | null>(null);
  const [ready, setReady] = useState(false), [open, setOpen] = useState(false), [spin, setSpin] = useState(true);
  const hasLid = product.style === 'mailer' || product.style === 'tray';
  const insideName = sides.find(x => /inside/i.test(x.name))?.name;

  useEffect(() => {
    const el = host.current; if (!el) return;
    let disposed = false, raf = 0;
    const W = el.clientWidth, H = el.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio)); renderer.setSize(W, H);
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92; // keeps print colours true
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;
    const camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 200);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.autoRotate = true; controls.autoRotateSpeed = 0.9; controls.enablePan = false;
    controls.addEventListener('start', () => { controls.autoRotate = false; setSpin(false); });
    scene.add(new THREE.HemisphereLight(0xfffaf2, 0xcfc9bf, 0.4));
    const fill = new THREE.DirectionalLight(0xf3f6ff, 0.32); fill.position.set(-10, 6, 4); scene.add(fill); // soft light from the left so no side goes flat grey
    const rim = new THREE.DirectionalLight(0xffffff, 0.35); rim.position.set(-4, 8, -10); scene.add(rim);
    const sun = new THREE.DirectionalLight(0xfffaf0, 1.55); sun.position.set(6, 12, 8); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0004;
    scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const root = new THREE.Group(); scene.add(root);
    let lid: THREE.Group | null = null, lidTarget = 0, zoomGoal = 0;
    const base = stock(material), aniso = renderer.capabilities.getMaxAnisotropy();
    MATERIAL = material;
    const face = (f: StudioFace) => sides.find(s => s.face === f);
    const named = (re: RegExp) => sides.find(s => re.test(s.name));
    const T = 0.06; // board thickness (inches)
    const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; };
    const at = <O extends THREE.Object3D>(o: O, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };

    (async () => {
      await ensureFonts(design);
      const st = product.style || 'flat', inner = plain({ color: base.color === '#1C1C1E' ? '#262626' : base.color, rough: 0.9 });
      const corr = isCorrugated(material);
      const dims = (() => {
        const fr = face('front') ?? face('back'), tp = face('top'), lf = face('left') ?? face('right');
        const L = fr ? sideDims(fr).w : tp ? sideDims(tp).w : 6, Hh = fr ? sideDims(fr).h : lf ? sideDims(lf).h : 3, D = lf ? sideDims(lf).w : tp ? sideDims(tp).h : 4;
        return { L, H: Hh, D };
      })();
      if (st === 'flat' || st === 'apparel') {
        const front = sides[0], back = sides[1], { w, h } = sideDims(front);
        if (/label/i.test(product.name) && sides.length === 1) { // label on a jar
          const r = w / (Math.PI * 2) / 0.8 + 0.15, jar = new THREE.Group();
          const glass = new THREE.MeshPhysicalMaterial({ color: '#f5f7fa', roughness: 0.06, transmission: 0.6, thickness: 0.4, transparent: true, opacity: 0.85 });
          jar.add(mesh(new THREE.CylinderGeometry(r, r, h * 1.7, 64), glass));
          const cap = mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, h * 0.35, 64), new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.4, metalness: 0.3 })); cap.position.y = h * 1.7 / 2 + h * 0.17; jar.add(cap);
          const lm = await faceMaterial(front, design, base, aniso); lm.side = THREE.FrontSide;
          const label = tag(mesh(new THREE.CylinderGeometry(r * 1.005, r * 1.005, h, 64, 1, true, -(w / r) / 2, w / r), lm), [front.name]); jar.add(label);
          jar.position.y = h * 1.7 / 2; jar.rotation.y = Math.PI / 4; root.add(jar); // label faces the camera
        } else if (/pouch/i.test(product.id + product.name)) {
          root.add(await pouch(front, back, design, base, aniso, w, h));
        } else if (/tote/i.test(product.id + product.name)) {
          root.add(await tote(front, back, design, base, aniso, w, h));
        } else {
          const thick = Math.max(0.02, Math.min(w, h) * 0.012);
          const mats = [plain(base), plain(base), plain(base), plain(base), await faceMaterial(front, design, base, aniso), back ? await faceMaterial(back, design, base, aniso) : plain(base)];
          // Front stands upright facing the viewer; the back leans behind it to the right, turned to show its print.
          const lean = Math.min(0.12, 0.6 / Math.max(h, 1));
          const card = tag(mesh(new THREE.BoxGeometry(w, h, thick), mats), [undefined, undefined, undefined, undefined, front.name, back?.name]);
          card.rotation.set(-lean, -0.18, 0); card.position.set(-w * 0.18, h / 2 * Math.cos(lean), w * 0.12);
          if (back) {
            const card2 = tag(mesh(new THREE.BoxGeometry(w, h, thick), [...mats.slice(0, 4), mats[5], mats[4]]), [undefined, undefined, undefined, undefined, back.name, front.name]);
            card2.rotation.set(-lean, 0.42, 0); card2.position.set(w * 0.42, h / 2 * Math.cos(lean), -w * 0.35); root.add(card2);
          }
          root.add(card);
        }
      } else if (st === 'mailer' || st === 'tray') {
        const { L, H: Hh, D } = dims;
        // Tray: floor + four walls (outside printed with the side designs).
        const tray = new THREE.Group();
        const innerSkin = await plainSkin(L, D, base, aniso), wallIn = await plainSkin(L, Hh, base, aniso);
        tray.add(at(mesh(new THREE.BoxGeometry(L, T, D), [inner, inner, innerSkin, inner, inner, inner]), 0, T / 2, 0));
        const wall = async (f: StudioFace, w: number, pos: THREE.Vector3, ry: number) => {
          const edge = corr ? flute(w, base.color) : inner, side = corr ? flute(Hh, base.color) : inner;
          const mats = [side, side, edge, edge, await faceMaterial(face(f), design, base, aniso, { w, h: Hh }), wallIn];
          const m = tag(mesh(new THREE.BoxGeometry(w, Hh, T), mats), [, , , , face(f)?.name]); m.position.copy(pos); m.rotation.y = ry; tray.add(m);
        };
        await wall('front', L, new THREE.Vector3(0, Hh / 2, D / 2 - T / 2), 0);
        await wall('back', L, new THREE.Vector3(0, Hh / 2, -D / 2 + T / 2), Math.PI);
        await wall('right', D - 2 * T, new THREE.Vector3(L / 2 - T / 2, Hh / 2, 0), Math.PI / 2);
        await wall('left', D - 2 * T, new THREE.Vector3(-L / 2 + T / 2, Hh / 2, 0), -Math.PI / 2);
        root.add(tray);
        // Lid hinged along the back top edge.
        lid = new THREE.Group(); lid.position.set(0, Hh, -D / 2);
        const top = await faceMaterial(face('top'), design, base, aniso, { w: L, h: D }), inside = await faceMaterial(named(/inside/i), design, base, aniso, { w: L, h: D });
        const le = corr ? flute(D, base.color) : inner, fe = corr ? flute(L, base.color) : inner;
        const lp = tag(mesh(new RoundedBoxGeometry(L + 0.02, T, D + 0.02, 2, T * 0.45), [le, le, top, inside, fe, fe]), [, , face('top')?.name, named(/inside/i)?.name]);
        // BoxGeometry face order: +x, -x, +y (top), -y (bottom), +z, -z. Top art on +y; rotate so the art reads from the front.
        lp.position.set(0, T / 2, D / 2); lid.add(lp);
        const flap = mesh(new THREE.BoxGeometry(L - 0.1, Hh * 0.92, T), await plainSkin(L, Hh, base, aniso)); flap.position.set(0, -Hh * 0.46 + T, D - 2.2 * T); lid.add(flap); // tucks inside the front wall
        root.add(lid);
      } else if (st === 'rigid') {
        const { L, H: Hh, D } = dims, baseH = Hh * 2.2;
        root.add(at(mesh(new RoundedBoxGeometry(L - 0.08, baseH, D - 0.08, 3, 0.04), plain({ color: '#F3F1EC', rough: 0.7 })), 0, baseH / 2, 0));
        const mats = [await faceMaterial(face('right'), design, base, aniso, { w: D, h: Hh }), await faceMaterial(face('left'), design, base, aniso, { w: D, h: Hh }), await faceMaterial(face('top'), design, base, aniso, { w: L, h: D }), inner, await faceMaterial(face('front'), design, base, aniso, { w: L, h: Hh }), await faceMaterial(face('back'), design, base, aniso, { w: L, h: Hh })];
        root.add(tag(at(mesh(new RoundedBoxGeometry(L, Hh, D, 3, 0.05), mats), 0, baseH - Hh / 2 + 0.05, 0), [face('right')?.name, face('left')?.name, face('top')?.name, undefined, face('front')?.name, face('back')?.name]));
      } else {
        const { L, H: Hh, D } = dims;
        const mats = [await faceMaterial(face('right'), design, base, aniso, { w: D, h: Hh }), await faceMaterial(face('left'), design, base, aniso, { w: D, h: Hh }), await faceMaterial(face('top'), design, base, aniso, { w: L, h: D }), plain(base), await faceMaterial(face('front'), design, base, aniso, { w: L, h: Hh }), await faceMaterial(face('back'), design, base, aniso, { w: L, h: Hh })];
        const b = mesh(st === 'bag' ? new THREE.BoxGeometry(L, Hh, D) : new RoundedBoxGeometry(L, Hh, D, 3, Math.min(0.06, Math.min(L, Hh, D) * 0.02)), mats); b.position.y = Hh / 2; tag(b, [face('right')?.name, face('left')?.name, face('top')?.name, undefined, face('front')?.name, face('back')?.name]); root.add(b);
        if (st === 'bag') { // rope handles
          const rope = new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.8 });
          for (const z of [D / 2 - 0.05, -D / 2 + 0.05]) {
            const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-L * 0.18, Hh - 0.2, z), new THREE.Vector3(-L * 0.14, Hh + Hh * 0.28, z), new THREE.Vector3(L * 0.14, Hh + Hh * 0.28, z), new THREE.Vector3(L * 0.18, Hh - 0.2, z)]);
            root.add(mesh(new THREE.TubeGeometry(curve, 40, 0.06, 10, false), rope));
          }
        }
        if (st === 'rsc') { // flap seam and tape
          root.add(at(new THREE.Mesh(new THREE.BoxGeometry(L * 1.001, 0.004, 0.02), new THREE.MeshStandardMaterial({ color: '#7a5a34' })), 0, Hh + 0.002, 0));
        }
      }
      if (disposed) return;
      // Frame the camera on the object.
      const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
      const cs = contactShadow(size.x, size.z); cs.position.x = centre.x; cs.position.z = centre.z; scene.add(cs);
      const r = size.length() / 2, dir = new THREE.Vector3(0.62, 0.5, 0.62).normalize();
      const corners = [0, 1].flatMap(i => [0, 1].flatMap(j => [0, 1].map(k => new THREE.Vector3(i ? box.max.x : box.min.x, j ? box.max.y : box.min.y, k ? box.max.z : box.min.z))));
      camera.aspect = Math.max(0.3, el.clientWidth / Math.max(1, el.clientHeight)); camera.updateProjectionMatrix();
      let dist = r * 0.8;
      for (let i = 0; i < 80; i++) { // step back until all eight corners sit inside 82% of the view
        camera.position.copy(centre).addScaledVector(dir, dist); camera.lookAt(centre); camera.updateMatrixWorld();
        if (corners.every(c => { const p = c.clone().project(camera); return Math.abs(p.x) < 0.82 && Math.abs(p.y) < 0.8; })) break;
        dist *= 1.06;
      }
      controls.target.copy(centre); camera.near = dist / 50; camera.far = dist * 10; camera.updateProjectionMatrix();
      controls.minDistance = dist * 0.5; controls.maxDistance = dist * 2.2; controls.maxPolarAngle = Math.PI * 0.49;
      sun.shadow.camera.left = -r * 2; sun.shadow.camera.right = r * 2; sun.shadow.camera.top = r * 2; sun.shadow.camera.bottom = -r * 2; sun.position.set(centre.x + r * 2, r * 5, centre.z + r * 3); sun.shadow.camera.updateProjectionMatrix();
      setReady(true);
    })();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (lid) { lid.rotation.x += (lidTarget - lid.rotation.x) * 0.12; }
      if (zoomGoal) { const v = camera.position.clone().sub(controls.target), d = v.length(), nd = d + (zoomGoal - d) * 0.1; v.setLength(nd); camera.position.copy(controls.target).add(v); if (Math.abs(nd - zoomGoal) < 0.01) zoomGoal = 0; }
      controls.update(); renderer.render(scene, camera);
    };
    tick();
    // Click a printed side to edit it; hover shows its name.
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const hit = (e: PointerEvent): string | null => {
      const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      for (const it of ray.intersectObjects(root.children, true)) {
        let o: THREE.Object3D | null = it.object; while (o && !o.userData.sides) o = o.parent;
        if (!o) return null;
        const list = o.userData.sides as (string | undefined)[], nm = list.length === 1 ? list[0] : list[it.face?.materialIndex ?? -1];
        return nm ?? null;
      }
      return null;
    };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && pickRef.current) { const n = hit(e); if (n) pickRef.current(n); } down = null; };
    const onMove = (e: PointerEvent) => { if (!pickRef.current || e.buttons) { setHover(null); return; } const n = hit(e), r = el.getBoundingClientRect(); renderer.domElement.style.cursor = n ? 'pointer' : 'grab'; setHover(n ? { name: n, x: e.clientX - r.left, y: e.clientY - r.top } : null); };
    const onLeave = () => setHover(null);
    renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp); renderer.domElement.addEventListener('pointermove', onMove); renderer.domElement.addEventListener('pointerleave', onLeave);
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); });
    ro.observe(el);
    api.current = {
      snap: () => { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
      toggleLid: () => { const opening = !lidTarget; lidTarget = opening ? -Math.PI * 0.62 : 0; zoomGoal = Math.min(controls.maxDistance, camera.position.distanceTo(controls.target) * (opening ? 1.75 : 1 / 1.75)); },
      spin: on => { controls.autoRotate = on; },
    };
    return () => {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp); renderer.domElement.removeEventListener('pointermove', onMove); renderer.domElement.removeEventListener('pointerleave', onLeave);
      scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []; mats.forEach(x => { Object.values(x).forEach(v => { if (v instanceof THREE.Texture) v.dispose(); }); x.dispose(); }); });
      pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [product, sides, design, material]);

  const download = () => { const url = api.current?.snap(); if (!url) return; const a = document.createElement('a'); a.href = url; a.download = `${product.name} mockup.png`; a.click(); };
  return (
    <div className="relative w-full" style={{ height }}>
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      {hover && <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-full bg-[#0A1433] px-3 py-1.5 text-[12px] font-semibold text-white shadow-lg" style={{ left: hover.x, top: hover.y }}>{hover.name} · click to design</div>}
      {ready && onPick && !open && <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#E6E8EF] bg-white/95 px-3.5 py-1.5 text-[12.5px] font-semibold text-[#3A3934] shadow-sm backdrop-blur">Click any side to design it · drag to turn</div>}
      {open && onPick && insideName && !design[insideName]?.layers?.length && <button type="button" onClick={() => onPick(insideName)} className="absolute right-3 top-3 rounded-xl border border-[#E6E8EF] bg-white px-3.5 py-2.5 text-left text-[12.5px] shadow-md hover:border-[#0A1433]"><span className="block font-bold">Print the inside too?</span><span className="text-[#6B7280]">Add a message or pattern inside the lid →</span></button>}
      {!ready && <div className="absolute inset-0 grid place-items-center"><span className="flex items-center gap-2 text-[13.5px] font-semibold text-[#6B7280]"><Loader2 size={17} className="animate-spin" />Building your 3D mockup…</span></div>}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-[#E6E8EF] bg-white/95 p-1 shadow-sm backdrop-blur">
        {hasLid && <button type="button" onClick={() => { api.current?.toggleLid(); setOpen(o => !o); }} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold hover:bg-[#F1F3F9] sm:px-3">{open ? <Package size={16} /> : <PackageOpen size={16} />}{open ? 'Close lid' : 'Open lid'}</button>}
        <button type="button" onClick={() => { const n = !spin; setSpin(n); api.current?.spin(n); }} className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold hover:bg-[#F1F3F9] sm:px-3 ${spin ? 'text-[#0A208C]' : ''}`}><RotateCw size={16} />{spin ? 'Stop turning' : 'Turn'}</button>
        <button type="button" onClick={download} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold hover:bg-[#F1F3F9] sm:px-3"><Download size={16} />Save image</button>
      </div>
    </div>
  );
}
