import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { BottomType, SockLength, SockLook } from "./types";

/**
 * 양말 3D 모델. 첫 화면과 착용 화면에서는 실시간으로,
 * 상품 사진(public/products)은 scripts/render-products.mjs로 미리 렌더링합니다.
 * 단위는 cm, 발끝이 +x, 바닥이 y=0입니다.
 */

/** 단면 하나: 앞선(정강이~발등) x,y / 뒷선(종아리~발바닥) x,y / 좌우 반폭 */
type Row = [number, number, number, number, number];

const FOOT: Row[] = [
  [10.6, 14, 2.5, 14, 3.45],
  [10.9, 11.6, 1.9, 10.2, 3.35],
  [11.8, 9.7, 0.75, 6.6, 3.4],
  [13.1, 8.5, 0.05, 3.6, 3.4],
  [14.5, 7.6, 0.7, 1.2, 3.4],
  [16, 6.9, 3.6, 0.15, 3.5],
  [18.2, 5.95, 9.2, 0.2, 3.85],
  [20.8, 4.95, 15.6, 0.1, 4.35],
  [23.2, 4.35, 20.4, 0, 4.45],
  [25, 3.75, 23.6, 0.1, 4],
  [26.1, 3.05, 25.4, 0.42, 3.05],
  [26.65, 2.25, 26.45, 1, 1.65],
  [26.75, 1.6, 26.75, 1.56, 0.05],
];
const SHIN: Row[] = [
  [12.2, 60, 0.2, 60, 5.9],
  [12.3, 42, -0.7, 42, 5.8],
  [12.1, 34, -0.7, 34, 5.7],
  [11.5, 26, 0.7, 26, 4.95],
  [10.9, 19.5, 2, 19.5, 4.05],
];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function sampleRows(rows: Row[], t: number): Row {
  const f = t * (rows.length - 1);
  const i = Math.min(rows.length - 2, Math.floor(f));
  const k = f - i;
  const at = (n: number) => rows[Math.min(rows.length - 1, Math.max(0, n))];
  return rows[0].map((_, c) => {
    const [a, b, d, e] = [at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c]];
    return (
      0.5 *
      (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3)
    );
  }) as Row;
}

/** 위쪽을 y에서 잘라낸 단면 목록 */
function rowsFrom(top: number): Row[] {
  const all = [...SHIN, ...FOOT];
  const below = all.filter((r) => r[1] < top - 1.2);
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (sampleRows(all, mid)[1] > top) lo = mid;
    else hi = mid;
  }
  return [sampleRows(all, lo), ...below];
}

interface Tube {
  geometry: THREE.BufferGeometry;
  /** 위에서부터 v까지의 길이(cm) */
  length: number;
}

/** 단면들을 이어 관을 만듭니다. from~to는 전체 길이 중 만들 구간입니다. */
function tube(
  rows: Row[],
  from: number,
  to: number,
  segs: number,
  offset: (v: number, angle: number, y: number) => number,
): Tube {
  const N = 600;
  const len = [0];
  let prev = sampleRows(rows, 0);
  for (let i = 1; i <= N; i++) {
    const r = sampleRows(rows, i / N);
    len.push(
      len[i - 1] +
        (Math.hypot(r[0] - prev[0], r[1] - prev[1]) + Math.hypot(r[2] - prev[2], r[3] - prev[3])) / 2,
    );
    prev = r;
  }
  const total = len[N];
  const rowAt = (v: number) => {
    const target = v * total;
    let i = 1;
    while (i < N && len[i] < target) i++;
    const k = (target - len[i - 1]) / (len[i] - len[i - 1] || 1);
    return sampleRows(rows, Math.min(1, (i - 1 + k) / N));
  };
  const around = 160;
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= segs; j++) {
    const v = from + ((to - from) * j) / segs;
    const [fx, fy, bx, by, w] = rowAt(v);
    const cx = (fx + bx) / 2;
    const cy = (fy + by) / 2;
    const half = Math.hypot(fx - bx, fy - by) / 2;
    const dx = (fx - bx) / (2 * half || 1);
    const dy = (fy - by) / (2 * half || 1);
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const e = 0.92;
      const ec = Math.sign(c) * Math.abs(c) ** e;
      const es = Math.sign(s) * Math.abs(s) ** e;
      const o = offset(v, a, cy) * Math.min(1, half / 2);
      pos.push(cx + dx * ec * (half + o), cy + dy * ec * (half + o), es * (w + o));
      uv.push(i / around, 1 - v);
      if (j < segs && i < around) {
        const p = j * (around + 1) + i;
        index.push(p, p + 1, p + around + 1, p + 1, p + around + 2, p + around + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  // 앞뒤가 만나는 이음매의 법선을 맞춥니다.
  const n = geometry.attributes.normal as THREE.BufferAttribute;
  for (let j = 0; j <= segs; j++) {
    const a = j * (around + 1);
    const b = a + around;
    const m = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, m.x, m.y, m.z);
    n.setXYZ(b, m.x, m.y, m.z);
  }
  return { geometry, length: total };
}

/* ───────────── 질감 ───────────── */

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

const WALES = 132;

/** 메리야스 짜임 높이맵. rib이면 두 코마다 골을 냅니다. */
function knitBump(rib: boolean) {
  const S = 64;
  const [c, x] = canvas(S * 4, S);
  const img = x.createImageData(S * 4, S);
  for (let py = 0; py < S; py++) {
    for (let px = 0; px < S * 4; px++) {
      const wale = (px % S) / S;
      const side = Math.abs(wale - 0.5) * 2;
      const phase = (py / S + side * 0.55) % 1;
      const loop = Math.sin(phase * Math.PI) ** 0.7 * Math.sin(Math.min(1, side * 1.15 + 0.12) * Math.PI) ** 0.6;
      const col = px / (S * 4);
      const ridge = rib ? 0.5 + 0.5 * Math.cos(col * Math.PI * 2) : 1;
      const h = rib ? loop * 0.3 * ridge + ridge ** 0.8 * 0.7 : loop;
      const i = (py * S * 4 + px) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.min(255, h * 255);
      img.data[i + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 16;
  return t;
}

function rng(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** 무늬. 가로는 둘레, 세로는 길이(cm)입니다. */
function colorMap(look: SockLook, length: number, cuff: number, fine: boolean) {
  const W = 2048;
  const px = 96;
  const H = Math.round(length * px);
  const [c, x] = canvas(W, H);
  const trim = look.trim ?? look.base;
  const top = cuff * H;
  x.fillStyle = look.base;
  x.fillRect(0, 0, W, H);
  x.fillStyle = look.accent;
  if (look.pattern === "stripe") {
    for (let y = top; y < H; y += px * 1.7) x.fillRect(0, y, W, px * 0.62);
  } else if (look.pattern === "sport") {
    x.fillRect(0, top + px * 1.1, W, px * 0.8);
    x.fillRect(0, top + px * 2.6, W, px * 0.8);
  } else if (look.pattern === "dot") {
    const n = 16;
    for (let r = 0, y = top + px; y < H; y += px * 0.95, r++) {
      for (let i = 0; i <= n; i++) {
        x.beginPath();
        x.ellipse(((i + (r % 2) / 2) * W) / n, y, 15, 17, 0, 0, 7);
        x.fill();
      }
    }
  } else if (look.pattern === "argyle") {
    const n = 6;
    const w = W / n;
    const h = px * 6;
    for (let y = top - h / 2; y < H; y += h) {
      for (let i = 0; i <= n; i++) {
        const cx = i * w;
        x.beginPath();
        x.moveTo(cx, y);
        x.lineTo(cx + w / 2, y + h / 2);
        x.lineTo(cx, y + h);
        x.lineTo(cx - w / 2, y + h / 2);
        x.fill();
      }
    }
    x.strokeStyle = trim;
    x.lineWidth = 5;
    for (let y = top - h; y < H; y += h) {
      for (let i = -1; i <= n; i++) {
        x.beginPath();
        x.moveTo(i * w, y);
        x.lineTo((i + 1) * w, y + h);
        x.moveTo((i + 1) * w, y);
        x.lineTo(i * w, y + h);
        x.stroke();
      }
    }
  } else if (look.pattern === "marl") {
    const r = rng(77);
    for (let i = 0; i < 26000; i++) {
      x.globalAlpha = 0.12 + r() * 0.5;
      x.fillStyle = r() > 0.25 ? look.accent : "#000";
      if (x.fillStyle === "#000000") x.globalAlpha *= 0.3;
      x.fillRect(r() * W, r() * H, 10 + r() * 46, 5 + r() * 4);
    }
    x.globalAlpha = 1;
  }
  if (look.trim) {
    x.fillStyle = trim;
    x.fillRect(0, H * (1 - 3.4 / length), W, H);
    x.beginPath();
    x.ellipse(W / 2, H * (1 - 22.5 / length), W * 0.24, px * 3.6, 0, 0, 7);
    x.fill();
  }
  let out = c;
  if (!fine) {
    const [half, hx] = canvas(W / 2, H / 2);
    hx.drawImage(c, 0, 0, W / 2, H / 2);
    c.width = 0;
    out = half;
  }
  const t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

let plainBump: THREE.Texture | null = null;
let ribBump: THREE.Texture | null = null;

function knitMaterial(rib: boolean, length: number, map: THREE.Texture | null, color: string) {
  const base = rib ? (ribBump ??= knitBump(true)) : (plainBump ??= knitBump(false));
  const bump = base.clone();
  bump.needsUpdate = true;
  bump.repeat.set(WALES / 4, length * 5.2);
  const lum = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l;
  const material = new THREE.MeshPhysicalMaterial({
    map,
    color: map ? "#fff" : color,
    bumpMap: bump,
    roughness: 0.94,
    sheen: lum < 0.2 ? 0.35 : 0.15,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(color).lerp(new THREE.Color("#fff"), 0.35),
    side: THREE.DoubleSide,
  });
  material.userData.relief = rib ? 0.08 : 0.034;
  return material;
}

/* ───────────── 물체 ───────────── */

export const SOCK_TOP: Record<SockLength, number> = { ankle: 13.5, crew: 25, knee: 38 };
const CUFF_CM: Record<SockLength, number> = { ankle: 1.8, crew: 3.2, knee: 3.6 };

function buildSock(look: SockLook, fine: boolean) {
  const rows = rowsFrom(SOCK_TOP[look.length]);
  // 발목 앞뒤로 잡히는 주름과 손으로 짠 듯한 미세한 울퉁불퉁함
  const folds = (_v: number, a: number, y: number) => {
    const side = Math.abs(a - Math.PI); // 앞 이음매에서도 끊기지 않는 각도
    const front = 0.5 + 0.5 * Math.cos(a);
    const ankle = Math.exp(-(((y - 11) / 3.2) ** 2));
    const shaft = Math.exp(-(((y - 17.5) / 4.5) ** 2));
    // 뾰족한 골과 넓은 마루가 비스듬히 엇갈리는 주름
    const crease = (p: number) => 1 - Math.abs(Math.sin(p)) ** 0.75;
    const diagonal = crease(y * 0.95 + side * 0.8 + Math.sin(a * 2 + 1) * 0.7);
    const counter = crease(y * 0.7 - side * 1.1 + 2 + Math.sin(a * 3) * 0.4);
    return (
      0.16 -
      ankle * (0.3 * diagonal * (0.35 + front) + 0.14 * counter) -
      shaft * 0.17 * counter * (0.4 + 0.6 * Math.sin(a * 1.5) ** 2) +
      0.07 * Math.sin(y * 0.55 + a * 2 + 1)
    );
  };
  const probe = tube(rows, 0, 1, 2, () => 0).length;
  const cuff = CUFF_CM[look.length] / probe;
  // 립 양말도 발끝은 평평한 조직으로 짭니다.
  const toe = look.pattern === "rib" ? 1 - 4.2 / probe : 1;
  const body = tube(rows, cuff * 0.96, toe, 320, folds);
  const map = colorMap(look, body.length, cuff, fine);
  const group = new THREE.Group();
  const bodyMesh = new THREE.Mesh(
    body.geometry,
    knitMaterial(look.pattern === "rib", body.length, map, look.base),
  );
  const cuffTube = tube(rows, 0, cuff, 40, (v, a, y) => {
    const k = v / cuff;
    const edge = smooth(0, 0.07, k) * smooth(1, 0.93, k);
    return folds(v, a, y) * 0.7 + 0.03 + edge * 0.1;
  });
  const cuffMesh = new THREE.Mesh(
    cuffTube.geometry,
    knitMaterial(true, cuffTube.length, null, look.trim ?? look.base),
  );
  group.add(bodyMesh, cuffMesh);
  if (toe < 1) {
    const cap = tube(rows, toe - 0.002, 1, 60, folds);
    group.add(new THREE.Mesh(cap.geometry, knitMaterial(false, cap.length, null, look.trim ?? look.base)));
  }
  return group;
}

function buildLeg(sockTop: number) {
  const rows = rowsFrom(58);
  const leg = tube(rows, 0, 0.99, 200, (_v, _a, y) => -0.85 + 0.6 * smooth(sockTop - 4, sockTop, y)); // 양말 주름에 비치지 않게 안쪽으로
  return new THREE.Mesh(
    leg.geometry,
    new THREE.MeshPhysicalMaterial({ color: "#d9d6d1", roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.6 }),
  );
}

function clothMaterial(hex: string) {
  const S = 32;
  const [c, x] = canvas(S, S);
  x.fillStyle = "#777";
  x.fillRect(0, 0, S, S);
  x.strokeStyle = "#fff";
  x.lineWidth = 7;
  for (let i = -1; i < 3; i++) {
    x.beginPath();
    x.moveTo(i * 16, 0);
    x.lineTo(i * 16 + S, S);
    x.stroke();
  }
  const bump = new THREE.CanvasTexture(c);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(110, 130);
  bump.anisotropy = 16;
  const material = new THREE.MeshPhysicalMaterial({
    color: hex,
    bumpMap: bump,
    roughness: 0.9,
    sheen: 0.25,
    sheenColor: new THREE.Color(hex).lerp(new THREE.Color("#fff"), 0.4),
    side: THREE.DoubleSide,
  });
  material.userData.relief = 0.016;
  return material;
}

function buildBottom(type: Exclude<BottomType, "skirt">, hex: string) {
  const hem = { long: 13, cropped: 21, shorts: 41 }[type];
  const rows: Row[] = [
    [17, 74, -4.6, 74, 9.4],
    [16.2, 54, -3.6, 54, 8.8],
    [15.4, 34, -2.6, 34, 8],
    [15, hem, -2.2, hem, 7.6],
  ];
  if (type === "shorts") rows.splice(2, 1);
  const t = tube(rows, 0, 1, 220, (_v, a, y) => {
    const down = y - hem;
    const side = Math.abs(a - Math.PI) + Math.sin(a) * 0.5;
    const fold = (p: number) => (1 - Math.abs(Math.sin(p)) ** 0.7) * 1.0;
    const vertical = Math.sin(a * 2 + 0.6 + y * 0.03) * 0.5 + Math.sin(a * 5 + 1.4 - y * 0.05) * 0.22;
    // 밑단 위로 쌓이는 비스듬한 주름
    const stack = Math.exp(-(((down - 8) / 7) ** 2));
    const pull = Math.exp(-(((down - 26) / 12) ** 2));
    const press = 0.45 * Math.exp(-((Math.atan2(Math.sin(a), Math.cos(a)) / 0.09) ** 2));
    return (
      vertical -
      stack * (0.95 * fold(y * 0.36 + side * 0.75 + Math.sin(a * 2)) + 0.5 * fold(y * 0.5 - side * 1.2 + 1)) -
      pull * 0.6 * fold(y * 0.15 - side * 0.9 + 0.6) +
      press * (1 - stack * 0.8)
    );
  });
  return new THREE.Mesh(t.geometry, clothMaterial(hex));
}

function buildSkirt(hex: string) {
  const rows: Row[] = [
    [21, 78, -5, 78, 15],
    [25, 60, -8, 60, 18],
    [27, 40, -10, 40, 20],
  ];
  const t = tube(rows, 0, 1, 120, (v, a) => (0.3 + v * 1.3) * Math.sin(a * 9 + Math.sin(a * 2)) * 0.9);
  const m = new THREE.Mesh(t.geometry, clothMaterial(hex));
  m.position.set(-1, 0, -6);
  return m;
}

/* ───────────── 장면 ───────────── */

export interface Worn {
  type: BottomType;
  hex: string;
}

export interface Studio {
  /** worn을 주면 하의와 함께 신은 모습, 없으면 양말만 */
  show(look: SockLook, worn?: Worn): void;
  resize(width: number, height: number, ratio: number): void;
  /** 기본 구도에서 더 돌릴 각도 */
  turn(radians: number): void;
  render(): void;
  dispose(): void;
}

export type Framing = "hero" | "packshot" | "worn";

export function createStudio(target: HTMLCanvasElement, framing: Framing): Studio {
  const renderer = new THREE.WebGLRenderer({
    canvas: target,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: framing === "packshot",
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
  scene.environmentIntensity = 0.3;
  pmrem.dispose();

  const key = new THREE.DirectionalLight("#fff", 2.5);
  key.position.set(-20, 92, 26);
  key.target.position.set(12, 12, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 22;
  key.shadow.blurSamples = 25;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.12;
  Object.assign(key.shadow.camera, { left: -45, right: 45, top: 60, bottom: -45, near: 10, far: 170 });
  const rim = new THREE.DirectionalLight("#fff", 0.9);
  rim.position.set(60, 40, -30);
  scene.add(key, key.target, rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.ShadowMaterial({ opacity: 0.1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const pivot = new THREE.Group();
  scene.add(pivot);
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 600);
  const baseAngle = -0.82;
  let height = 26;
  let centerX = 0;

  const clear = () => {
    pivot.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      const m = o.material as THREE.MeshPhysicalMaterial;
      m.map?.dispose();
      m.bumpMap?.dispose();
      m.dispose();
    });
    pivot.clear();
  };

  /** 피사체를 화면에 맞춥니다. */
  const frame = () => {
    const worn = framing === "worn";
    const tall = worn ? 50 : height + (framing === "hero" ? 5 : 11);
    const wide = worn ? 50 : framing === "hero" ? 34 : 41;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const dist = Math.max(tall / 2 / half, wide / 2 / (half * camera.aspect));
    const cy = worn ? (dist * half * 2) / 2 - 5 : height / 2 - 0.5;
    const tilt = 0.13;
    camera.position.set(centerX, cy + dist * Math.sin(tilt), dist * Math.cos(tilt));
    camera.lookAt(centerX, cy, 0);
    camera.updateProjectionMatrix();
    // three.js의 범프는 픽셀 단위로 계산돼 해상도가 높을수록 얕아집니다. 1cm당 픽셀 수로 보정합니다.
    const perCm = renderer.domElement.height / (2 * half * dist);
    pivot.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const m = o.material as THREE.MeshPhysicalMaterial;
      if (m.userData.relief) m.bumpScale = m.userData.relief * perCm;
    });
  };

  return {
    show(look, worn) {
      clear();
      height = SOCK_TOP[look.length];
      const place = (dx: number, dz: number, turn: number) => {
        const one = new THREE.Group();
        one.add(buildSock(look, framing === "packshot"));
        if (worn) {
          one.add(buildLeg(SOCK_TOP[look.length]));
          if (worn.type !== "skirt") one.add(buildBottom(worn.type, worn.hex));
        }
        one.position.set(dx, 0, dz);
        one.rotation.y = turn;
        pivot.add(one);
      };
      if (worn) {
        place(-15, 8, -0.06);
        place(-10, -10, 0.12);
        if (worn.type === "skirt") {
          const s = buildSkirt(worn.hex);
          s.position.set(-20, 0, -3);
          pivot.add(s);
        }
      } else if (framing === "hero") {
        place(-12.5, 0, 0);
      } else {
        place(-14.5, 5, 0);
        place(-11, -5.6, 0.06);
      }
      pivot.traverse((o) => {
        if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
      });
      pivot.rotation.y = baseAngle;
      pivot.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(pivot, true);
      // 돌아가는 양말은 회전축을, 고정된 사진은 피사체의 중심을 화면 가운데에 둡니다.
      centerX = framing !== "hero" ? (box.min.x + box.max.x) / 2 : 0;
      frame();
    },
    resize(w, h, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      frame();
    },
    turn(r) {
      pivot.rotation.y = baseAngle + r;
    },
    render() {
      renderer.render(scene, camera);
    },
    dispose() {
      clear();
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      scene.environment?.dispose();
      key.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
