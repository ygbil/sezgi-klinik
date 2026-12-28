import * as THREE from "three";
import { Builder, clamp, font, mix, palette, Screen, smooth, type Materials } from "./kit";
import { seated, standing } from "./person";

/*
  Odaların eşyaları ve akıllı sistemleri. Her sistemin bir `update`i var:
  u = 0 iken bekliyor, 0-1 arası çalışıyor, 1 iken işini bitirmiş.
*/
export type SceneTexts = {
  welcome: string; scan: string; registered: string;
  next: string; wait: string; minutes: string;
  pulse: string; ready: string; scanning: string; done: string;
};
export type Live = { ticket: string; wait: number };

const doctorBlue = { top: palette.primary, hair: "#3b2a22", coat: true };
const { white, steel, soft, tint, ink, primary, wood } = palette;

function plant(b: Builder, x: number, z: number, s = 1) {
  b.cylinder(0.2 * s, 0.4 * s, white, x, 0, z, { top: 0.26 * s });
  for (const [dx, dy, dz, r] of [[0, 0.72, 0, 0.3], [0.2, 0.56, 0.1, 0.22], [-0.19, 0.6, 0.08, 0.23]]) b.ball(r * s, r > 0.25 ? palette.leaf : palette.leafDark, x + dx * s, dy * s, z + dz * s);
}

function chair(b: Builder, x: number, z: number, color: string, ry = 0) {
  const back = (d: number): [number, number] => [x - Math.sin(ry) * d, z - Math.cos(ry) * d];
  b.box(0.62, 0.12, 0.6, color, x, 0.38, z, { ry, round: 0.06 });
  b.box(0.62, 0.62, 0.12, color, back(0.28)[0], 0.46, back(0.28)[1], { ry, round: 0.06 });
  b.cylinder(0.06, 0.38, steel, x, 0, z);
  b.cylinder(0.24, 0.05, steel, x, 0, z);
}

function desk(b: Builder, x: number, z: number, w: number, d: number) {
  b.box(w, 0.08, d, wood, x, 0.78, z);
  for (const s of [-1, 1]) b.box(w > d ? 0.1 : d > w ? w * 0.86 : 0.1, 0.78, w > d ? d * 0.86 : 0.1, white, x + (w > d ? s * (w / 2 - 0.1) : 0), 0, z + (w > d ? 0 : s * (d / 2 - 0.1)));
}

/** Bilgisayar ekranı; ry yönüne bakar */
function monitor(b: Builder, x: number, y: number, z: number, ry: number) {
  b.box(0.7, 0.46, 0.05, ink, x, y + 0.16, z, { ry });
  b.box(0.62, 0.38, 0.02, soft, x + Math.sin(ry) * 0.03, y + 0.2, z + Math.cos(ry) * 0.03, { ry, round: 0.005 });
  b.box(0.09, 0.2, 0.06, steel, x - Math.sin(ry) * 0.03, y, z - Math.cos(ry) * 0.03);
  b.box(0.3, 0.03, 0.2, steel, x, y, z, { ry });
}

const card = (c: CanvasRenderingContext2D, w: number, h: number, color = "#faf8f2") => {
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  c.textAlign = "center";
  c.textBaseline = "middle";
};
const tick = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.fillStyle = primary;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = white;
  c.lineWidth = r * 0.22;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x - r * 0.42, y + r * 0.04);
  c.lineTo(x - r * 0.1, y + r * 0.36);
  c.lineTo(x + r * 0.46, y - r * 0.32);
  c.stroke();
};

export function furnish(materials: Materials, t: SceneTexts, live: Live) {
  const group = new THREE.Group();
  const b = new Builder();
  const screens: Screen[] = [];
  const screen = (w: number, h: number, x: number, y: number, z: number, pixels?: number) => {
    const s = new Screen(w, h, pixels);
    s.mesh.position.set(x, y, z);
    group.add(s.mesh);
    screens.push(s);
    return s;
  };
  /** Sistem üç evreden birine geçtiğinde ekranı bir kez yeniden çizer */
  const phaseDrawer = (draw: (phase: 0 | 1 | 2) => void) => {
    let last = -1;
    const redraw = (phase: 0 | 1 | 2) => { last = phase; draw(phase); };
    redraw(0);
    return Object.assign((u: number) => { const p = u <= 0 ? 0 : u < 1 ? 1 : 2; if (p !== last) redraw(p); }, { again: () => redraw(last as 0 | 1 | 2) });
  };

  /* 1. Kayıt */
  b.box(1, 1.05, 3.4, white, -10.5, 0, 4.2, { round: 0.12 });
  b.box(1.16, 0.08, 3.56, wood, -10.5, 1.05, 4.2, { round: 0.04 });
  b.box(0.04, 0.5, 2.6, primary, -9.98, 0.3, 4.2, { round: 0.01 });
  monitor(b, -10.55, 1.13, 4.9, -Math.PI / 2 - 0.3);
  standing(b, { top: "#7a86b8", hair: "#1f1a18", skin: "#d49d76" }, -11.4, 4.2, Math.PI / 2);
  plant(b, -11.3, 6.3, 1.15);
  plant(b, -4.6, 1.9, 1);
  b.box(1.9, 0.14, 0.62, soft, -5.4, 0.36, 6.2, { round: 0.07 });
  for (const x of [-6.1, -4.7]) b.box(0.1, 0.36, 0.5, steel, x, 0, 6.2);
  b.box(0.9, 0.08, 0.7, steel, -8.2, 0, 2.2);
  b.box(0.34, 1.05, 0.2, white, -8.2, 0.06, 2.1, { round: 0.08 });
  b.box(1.16, 1.5, 0.12, ink, -8.2, 0.95, 2.1, { round: 0.06 });
  const kiosk = screen(1.04, 1.38, -8.2, 1.7, 2.17);
  const drawKiosk = phaseDrawer((phase) => kiosk.draw((c, w, h) => {
    card(c, w, h, phase === 2 ? "#e3efe8" : "#faf8f2");
    c.fillStyle = primary;
    c.fillRect(0, 0, w, 74);
    c.fillStyle = white;
    c.font = font(34);
    c.fillText("Sezgi", w / 2, 39);
    if (phase === 2) tick(c, w / 2, 220, 74);
    else {
      c.strokeStyle = phase ? primary : "#a9b8ae";
      c.lineWidth = 12;
      c.lineCap = "round";
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        c.beginPath();
        c.moveTo(w / 2 + sx * 84, 220 + sy * 44);
        c.lineTo(w / 2 + sx * 84, 220 + sy * 84);
        c.lineTo(w / 2 + sx * 44, 220 + sy * 84);
        c.stroke();
      }
      // Randevu kodu (QR'a benzeyen desen)
      c.fillStyle = phase ? primary : "#a9b8ae";
      for (let row = 0; row < 7; row++) for (let col = 0; col < 7; col++) {
        const corner = (row < 3 || row > 3) && (col < 3 || col > 3) && !(row > 3 && col > 3);
        const center = row % 4 === 1 && col % 4 === 1;
        if (corner ? !center : (row * 3 + col * 5) % 4 < 2) c.fillRect(w / 2 - 55 + col * 16, 165 + row * 16, 14, 14);
      }
    }
    c.fillStyle = ink;
    c.font = font(phase === 2 ? 38 : 34);
    c.fillText([t.welcome, t.scan, t.registered][phase], w / 2, 376, w - 30);
  }));
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.05), materials.beam);
  beam.position.set(-8.2, 1.7, 2.19);
  group.add(beam);

  /* 2. Bekleme */
  const seatColor = "#8db8a6";
  for (const [x, z] of [[1.1, 4.3], [2, 4.3], [2.9, 4.3], [1.1, 5.9], [2, 5.9], [2.9, 5.9]]) chair(b, x, z, seatColor, Math.PI);
  seated(b, { top: palette.sand, hair: "#241c19", skin: "#c98f68" }, 2.9, 4.3, Math.PI);
  seated(b, { top: palette.mint, hair: "#a8672f" }, 1.1, 5.9, Math.PI);
  seated(b, { top: "#8f9cc9", hair: "#a9adb3" }, 2, 5.9, Math.PI);
  b.box(0.95, 0.42, 2.5, palette.mint, -3.25, 0.06, 5.7, { round: 0.14 });
  b.box(0.34, 0.86, 2.5, palette.mint, -3.6, 0.06, 5.7, { round: 0.14 });
  b.cylinder(0.44, 0.06, wood, -2, 0.4, 5.8);
  b.cylinder(0.05, 0.4, steel, -2, 0, 5.8);
  b.box(0.34, 0.03, 0.24, primary, -2, 0.46, 5.8, { ry: 0.4, round: 0.01 });
  plant(b, -3.3, 1.95, 1.1);
  b.box(0.1, 1.2, 0.1, steel, 2.3, 0, 1.75);
  b.box(2.7, 1.42, 0.12, ink, 2.3, 1.05, 1.75, { round: 0.06 });
  const board = screen(2.56, 1.28, 2.3, 1.76, 1.82, 512);
  const drawBoard = phaseDrawer((phase) => board.draw((c, w, h) => {
    card(c, w, h, phase === 1 ? primary : "#faf8f2");
    c.fillStyle = phase === 1 ? white : "#59605b";
    c.font = font(34, 500);
    c.fillText(t.next, w / 2, 42);
    c.fillStyle = phase === 1 ? white : ink;
    c.font = font(116);
    c.fillText(live.ticket, w / 2, 126);
    c.font = font(30, 500);
    c.fillStyle = phase === 1 ? white : "#2b6a55";
    c.fillText(`${t.wait}: ${live.wait} ${t.minutes}`, w / 2, 216, w - 40);
  }));

  /* 3. Muayene */
  desk(b, -10.7, -5.4, 2, 0.9);
  monitor(b, -10.9, 0.86, -5.5, 0.5);
  chair(b, -10.6, -4.3, soft, Math.PI / 2);
  seated(b, { top: "#7fb3c4", hair: "#2a2523", skin: "#dca57d", coat: true }, -10.6, -4.3, Math.PI / 2);
  b.box(2.3, 0.2, 0.95, soft, -5.6, 0.62, -5.2, { round: 0.09 });
  b.box(0.75, 0.22, 0.8, white, -4.9, 0.78, -5.2, { round: 0.1, rz: 0.18 });
  b.box(1.7, 0.62, 0.6, white, -5.6, 0, -5.2, { round: 0.05 });
  b.box(1.4, 1.9, 0.5, white, -11, 0, -6.65);
  for (const y of [0.5, 1.1]) b.box(1.3, 0.05, 0.03, soft, -11, y, -6.38, { round: 0.01 });
  plant(b, -4.7, -1.9, 0.9);
  b.cylinder(0.3, 0.06, steel, -7.9, 0, -6.2);
  b.cylinder(0.05, 1.2, steel, -7.9, 0, -6.2);
  b.box(1.94, 1.16, 0.14, ink, -7.9, 1.1, -6.2, { round: 0.07 });
  // Nabız çizgisi: ekran kaymıyor, üzerindeki desen kayıyor
  const pulse = screen(1.8, 1.02, -7.9, 1.68, -6.12, 512);
  let pulsePhase = -1;
  let pulseShift = -1;
  const drawPulse = (u: number, time: number) => {
    const phase = u <= 0 ? 0 : 1;
    const shift = phase ? Math.floor(time * 24) : 0;
    if (phase === pulsePhase && shift === pulseShift) return;
    pulsePhase = phase;
    pulseShift = shift;
    pulse.draw((c, w, h) => {
      card(c, w, h, "#122a1d");
      c.strokeStyle = "#234533";
      c.lineWidth = 2;
      for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      c.strokeStyle = "#8fd0b4";
      c.lineWidth = 7;
      c.lineJoin = "round";
      c.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const k = (x + shift * 7) % 190;
        const beat = k < 14 ? -k * 1.6 : k < 30 ? -22 + (k - 14) * 7 : k < 44 ? 90 - (k - 30) * 13.6 : k < 54 ? -100 + (k - 44) * 10 : 0;
        c.lineTo(x, 120 + (phase ? beat * 0.72 : 0));
      }
      c.stroke();
      c.textAlign = "left";
      c.fillStyle = white;
      c.font = font(54);
      c.fillText(phase ? "68 bpm" : t.ready, 28, h - 44);
      c.textAlign = "right";
      c.fillStyle = "#8fd0b4";
      c.font = font(30, 500);
      c.fillText(t.pulse, w - 28, h - 42);
    });
  };

  /* 4. Laboratuvar: robot kol tüpleri analiz cihazına taşır */
  b.box(7.2, 0.86, 0.95, white, 0, 0, -6.4);
  b.box(7.3, 0.08, 1.05, "#e6e6dc", 0, 0.86, -6.4);
  b.box(1.5, 0.95, 0.75, white, -2.6, 0.94, -6.45, { round: 0.1 });
  b.box(1, 0.4, 0.03, "#122a1d", -2.6, 1.34, -6.06, { round: 0.01 });
  b.box(0.8, 0.62, 0.6, tint, 3, 0.94, -6.45, { round: 0.08 });
  b.cylinder(0.12, 0.34, ink, 3, 1.5, -6.45, { rz: 0.4 });
  b.box(1.1, 1.9, 0.8, "#f1efe7", 3.3, 0, -2.2, { round: 0.07 });
  b.box(0.05, 1.4, 0.6, soft, 2.72, 0.3, -2.2, { round: 0.02 });
  standing(b, { ...doctorBlue, top: palette.mint, hair: "#5a2e1f", bun: true }, 1.7, -5.2, Math.PI * 0.85);
  b.box(0.95, 0.12, 0.42, soft, 0.95, 0.94, -6.3);
  const tubeColors = [palette.coral, primary, palette.sand, palette.mint];
  tubeColors.forEach((color, i) => b.cylinder(0.06, 0.34, color, 0.62 + i * 0.22, 1.02, -6.3));
  plant(b, -3.4, -1.9, 0.95);
  const arm = new THREE.Group();
  arm.position.set(-0.55, 0.94, -6.35);
  arm.add(new Builder().cylinder(0.26, 0.16, ink, 0, 0, 0).cylinder(0.14, 0.4, primary, 0, 0.14, 0).build(materials.paint));
  const shoulder = new THREE.Group();
  shoulder.position.y = 0.55;
  shoulder.add(new Builder().ball(0.17, ink, 0, 0, 0).box(0.17, 0.95, 0.17, white, 0, 0, 0, { round: 0.08 }).build(materials.paint));
  const elbow = new THREE.Group();
  elbow.position.y = 0.92;
  elbow.add(new Builder().ball(0.14, primary, 0, 0, 0).box(0.13, 0.85, 0.13, white, 0, 0, 0, { round: 0.06 }).box(0.24, 0.08, 0.2, ink, 0, 0.82, 0).build(materials.paint));
  const tube = new Builder().cylinder(0.06, 0.34, palette.coral, 0, 0.86, 0).build(materials.paint);
  elbow.add(tube);
  shoulder.add(elbow);
  arm.add(shoulder);
  group.add(arm);
  const labLight = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.07, 0.04), materials.glow);
  labLight.position.set(-2.6, 1.17, -6.06);
  group.add(labLight);

  /* 5. Cilt tarama: halka biçimli 3D tarayıcı */
  const ring = new THREE.TorusGeometry(1.02, 0.42, 26, 60);
  ring.scale(1, 1, 1.5);
  b.add(ring, white, 8.6, 1.5, -5.3);
  b.box(1.9, 0.5, 1.2, white, 8.6, 0, -5.3, { round: 0.14 });
  b.box(0.66, 0.6, 2, "#efece4", 8.6, 0, -3.7, { round: 0.1 });
  desk(b, 5.3, -5.5, 0.9, 2);
  monitor(b, 5.2, 0.86, -5.9, Math.PI / 2 + 0.2);
  monitor(b, 5.2, 0.86, -5, Math.PI / 2 - 0.1);
  chair(b, 6.3, -5.5, soft, -Math.PI / 2);
  seated(b, { ...doctorBlue, top: "#c9798c", hair: "#8a5a33" }, 6.3, -5.5, -Math.PI / 2);
  b.box(0.9, 1.7, 0.5, white, 11.3, 0, -6.6);
  plant(b, 11.3, -1.9, 1);
  const table = new Builder().box(0.8, 0.14, 2.5, soft, 0, 0, 0, { round: 0.07 }).box(0.6, 0.12, 0.42, white, 0, 0.12, -0.96, { round: 0.05 }).build(materials.paint);
  table.position.set(8.6, 1.02, -3.7);
  group.add(table);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.05, 12, 60), materials.glow);
  halo.position.set(8.6, 1.5, -4.66);
  group.add(halo);
  b.box(1.5, 0.86, 0.1, ink, 10.95, 1.05, -4.2, { ry: -0.5, round: 0.05 });
  b.box(0.1, 1.1, 0.1, steel, 10.95, 0, -4.24);
  const mr = screen(1.38, 0.74, 10.92, 1.48, -4.14);
  mr.mesh.rotation.y = -0.5;
  const drawMr = phaseDrawer((phase) => mr.draw((c, w, h) => {
    card(c, w, h, phase === 1 ? "#122a1d" : "#faf8f2");
    if (phase === 2) tick(c, w / 2, 70, 42);
    c.fillStyle = phase === 1 ? white : ink;
    c.font = font(46);
    c.fillText([t.ready, t.scanning, t.done][phase], w / 2, phase === 2 ? 152 : h / 2, w - 24);
  }));

  /* 6. Eczane: raftan kutuyu alan otomatik sistem */
  const boxColors = [primary, palette.coral, palette.mint, palette.sand, white, soft];
  for (const y of [0.1, 0.62, 1.14, 1.66]) {
    b.box(0.55, 0.05, 4.4, steel, 11.55, y, 4.1, { round: 0.02 });
    for (let i = 0; i < 13; i++) {
      if (y > 1.6 && i === 8) continue; // robotun aldığı kutunun yeri
      const h = 0.2 + ((i * 7 + Math.round(y * 10)) % 4) * 0.05;
      b.box(0.34, h, 0.24, boxColors[(i * 5 + Math.round(y * 7)) % 6], 11.5, y + 0.05, 2.2 + i * 0.32, { round: 0.02 });
    }
  }
  for (const z of [1.9, 6.3]) b.box(0.55, 2.2, 0.06, white, 11.55, 0, z);
  b.box(0.8, 1.02, 3.2, white, 9.9, 0, 4.1, { round: 0.1 });
  b.box(0.92, 0.07, 3.32, wood, 9.9, 1.02, 4.1, { round: 0.03 });
  b.box(0.04, 0.44, 2.4, primary, 9.48, 0.3, 4.1, { round: 0.01 });
  standing(b, { top: palette.mint, hair: "#3b2a22", coat: true, bun: true }, 10.65, 3.1, -Math.PI / 2);
  plant(b, 4.8, 6.2, 1.15);
  for (const x of [5.2, 6.1]) chair(b, x, 2, seatColor, 0);
  b.box(0.07, 0.07, 4.4, steel, 10.95, 2.42, 4.1);
  for (const z of [1.95, 6.25]) b.box(0.07, 2.45, 0.07, steel, 10.95, 0, z);
  const carrier = new Builder().box(0.36, 0.14, 0.36, ink, 0, 0, 0).box(0.06, 0.34, 0.06, primary, 0, -0.32, 0).build(materials.paint);
  carrier.position.set(10.95, 2.36, 4.76);
  group.add(carrier);
  const parcel = new Builder().box(0.38, 0.28, 0.3, primary, 0, 0, 0, { round: 0.03 }).box(0.39, 0.07, 0.31, white, 0, 0.1, 0, { round: 0.01 }).build(materials.paint);
  group.add(parcel);

  group.add(b.build(materials.paint));

  /** progress[i]: i numaralı odanın sistemi (1-6) */
  function update(progress: number[], time: number) {
    const [, reception, waiting, exam, lab, imaging, pharmacy] = progress;

    drawKiosk(reception);
    const scanning = reception > 0 && reception < 1;
    materials.beam.opacity = scanning ? 0.85 : 0;
    beam.position.y = 1.62 + Math.sin(reception * Math.PI * 6) * 0.42;

    drawBoard(waiting);
    drawPulse(exam, time);

    // Robot kol: uzan, tüpü al, dön, cihaza bırak, geri dön
    const reach = Math.sin(clamp(lab / 0.36) * Math.PI) + Math.sin(clamp((lab - 0.5) / 0.36) * Math.PI);
    arm.rotation.y = mix(-Math.PI / 2, Math.PI / 2, smooth((lab - 0.24) / 0.32)) + smooth((lab - 0.86) / 0.14) * -0.7;
    shoulder.rotation.x = 0.12 + reach * 0.5;
    elbow.rotation.x = 1.3 + reach * 0.62;
    tube.visible = lab > 0.18 && lab < 0.68;

    const inside = smooth(imaging / 0.32) * (1 - smooth((imaging - 0.72) / 0.28));
    table.position.z = -3.7 - inside * 1.5;
    drawMr(imaging);
    materials.glow.emissiveIntensity = 0.15 + (inside > 0.5 ? 0.9 + Math.sin(time * 7) * 0.35 : 0) + (lab > 0.6 && lab < 1 ? 0.8 : 0);

    const slide = smooth(pharmacy / 0.45);
    const drop = smooth((pharmacy - 0.5) / 0.32);
    const handover = smooth((pharmacy - 0.82) / 0.18);
    carrier.position.z = mix(4.76, 4.3, slide);
    if (pharmacy <= 0) parcel.position.set(11.5, 1.86, 4.76);
    else parcel.position.set(mix(mix(11.5, 10.95, smooth(pharmacy / 0.2)), 9.9, drop), mix(mix(1.86, 1.94, slide), 1.24, drop), mix(carrier.position.z, 4.1, handover));
  }

  function setLive(next: Live) {
    Object.assign(live, next);
    drawBoard.again();
  }
  return { group, update, setLive, dispose: () => screens.forEach((s) => s.dispose()) };
}
