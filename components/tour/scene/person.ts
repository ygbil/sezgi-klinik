import * as THREE from "three";
import { Builder, palette, type Materials } from "./kit";

export type Look = { top: string; hair: string; skin?: string; pants?: string; coat?: boolean; bun?: boolean };

/** Gövde, baş ve saç. Ayakta duran, oturan ve yürüyen kişiler ortak kullanır. */
function body(b: Builder, look: Look, x: number, y: number, z: number, ry = 0) {
  const skin = look.skin ?? "#f0c3a0";
  const side = (offset: number, forward = 0): [number, number] => [
    x + Math.cos(ry) * offset + Math.sin(ry) * forward,
    z - Math.sin(ry) * offset + Math.cos(ry) * forward,
  ];
  b.capsule(0.27, 0.86, look.coat ? palette.white : look.top, x, y, z);
  if (look.coat) {
    const [fx, fz] = side(0, 0.2);
    b.box(0.17, 0.5, 0.14, look.top, fx, y + 0.24, fz, { ry });
  }
  for (const s of [-1, 1]) {
    const [ax, az] = side(s * 0.33, 0.03);
    b.capsule(0.085, 0.6, look.coat ? "#f3f1ea" : look.top, ax, y + 0.14, az, { rz: s * 0.14 });
  }
  b.ball(0.25, skin, x, y + 1.07, z);
  const [hx, hz] = side(0, -0.05);
  b.add(new THREE.SphereGeometry(0.275, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), look.hair, hx, y + 1.1, hz, { rx: -0.28 * Math.cos(ry), rz: 0.28 * Math.sin(ry) });
  if (look.bun) {
    const [bx, bz] = side(0, -0.16);
    b.ball(0.13, look.hair, bx, y + 1.4, bz);
  }
}

export function standing(b: Builder, look: Look, x: number, z: number, ry = 0) {
  for (const s of [-1, 1]) b.capsule(0.11, 0.62, look.pants ?? "#5b6b80", x + Math.cos(ry) * s * 0.13, 0, z - Math.sin(ry) * s * 0.13);
  body(b, look, x, 0.5, z, ry);
}

export function seated(b: Builder, look: Look, x: number, z: number, ry = 0, seat = 0.5) {
  const pants = look.pants ?? "#5b6b80";
  const fx = Math.sin(ry);
  const fz = Math.cos(ry);
  for (const s of [-1, 1]) {
    const ox = Math.cos(ry) * s * 0.14;
    const oz = -Math.sin(ry) * s * 0.14;
    b.capsule(0.11, 0.56, pants, x + ox + fx * 0.26, seat - 0.16, z + oz + fz * 0.26, { rx: Math.PI / 2 * fz, rz: -Math.PI / 2 * fx });
    b.capsule(0.1, 0.54, pants, x + ox + fx * 0.48, 0, z + oz + fz * 0.48);
  }
  body(b, look, x, seat, z, ry);
}

/** Geziyi yapan hasta: bacakları ayrı parça olduğu için yürüyebilir. */
export function createWalker(materials: Materials, look: Look) {
  const group = new THREE.Group();
  const upper = new Builder();
  body(upper, look, 0, 0.5, 0);
  group.add(upper.build(materials.paint));

  const legs = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.13, 0.62, 0);
    pivot.add(new Builder().capsule(0.11, 0.62, look.pants ?? "#5b6b80", 0, -0.62, 0).build(materials.paint));
    group.add(pivot);
    return pivot;
  });

  /** `distance` yürünen yol: adımlar yola bağlı, bu yüzden ayaklar kaymaz. */
  function pose(distance: number, moving: number) {
    const swing = Math.sin(distance * 4.2) * 0.6 * moving;
    legs[0].rotation.x = swing;
    legs[1].rotation.x = -swing;
    group.position.y = Math.abs(Math.cos(distance * 4.2)) * 0.05 * moving;
  }
  return { group, pose };
}
