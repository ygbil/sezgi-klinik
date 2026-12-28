import * as THREE from "three";
import { Builder, clamp, palette, Screen, font, smooth, type Materials } from "./kit";
import { rooms } from "./stops";

const WALL = 1.5;
const THICK = 0.16;
const DOOR = 1.9;

const floors: Record<(typeof rooms)[number]["id"], string> = {
  reception: "#e4ece2",
  waiting: "#f3ead9",
  exam: "#dfeae4",
  lab: "#e9ecdf",
  imaging: "#efe5dc",
  pharmacy: "#f5e6d3",
};

type DoorSpot = { x: number; z: number; alongX: boolean };

/** Kapıların yeri hastanın yoluyla aynı hizada */
const doorSpots: DoorSpot[] = [
  { x: -8, z: 7, alongX: true },
  { x: -4, z: 4.2, alongX: false },
  { x: 0, z: 1.25, alongX: true },
  { x: -8, z: -1.25, alongX: true },
  { x: 0, z: -1.25, alongX: true },
  { x: 8, z: -1.25, alongX: true },
  { x: 8, z: 1.25, alongX: true },
  { x: 8, z: 7, alongX: true },
];

/** Bir duvarı, üzerindeki kapı boşluklarını atlayarak örer. */
function wall(b: Builder, alongX: boolean, fixed: number, from: number, to: number, height = WALL) {
  const gaps = doorSpots
    .filter((d) => d.alongX === alongX && (alongX ? d.z : d.x) === fixed)
    .map((d) => (alongX ? d.x : d.z))
    .filter((c) => c > from && c < to)
    .sort((p, q) => p - q);

  let start = from;
  for (const end of [...gaps.map((c) => c - DOOR / 2), to]) {
    const length = end - start;
    const middle = start + length / 2;
    const [x, z] = alongX ? [middle, fixed] : [fixed, middle];
    const [w, d] = alongX ? [length + THICK, THICK] : [THICK, length + THICK];
    b.box(w, height, d, palette.wall, x, 0, z, { round: 0.02 });
    b.box(w + 0.02, 0.07, d + 0.02, palette.cap, x, height, z, { round: 0.02 });
    start = end + DOOR;
  }
}

function tree(b: Builder, x: number, z: number, size = 1) {
  b.cylinder(0.1 * size, 0.8 * size, "#b08a63", x, 0, z);
  b.ball(0.62 * size, palette.leaf, x, 1.25 * size, z);
  b.ball(0.44 * size, palette.leafDark, x + 0.36 * size, 1 * size, z + 0.16 * size);
  b.ball(0.4 * size, "#86c39e", x - 0.32 * size, 1.05 * size, z + 0.2 * size);
}

export function createBuilding(materials: Materials, brand: string) {
  const group = new THREE.Group();
  const b = new Builder();

  // Arsa, temel ve oda zeminleri
  b.box(31, 0.5, 23, "#d3e2cd", 0, -0.62, 0.9, { round: 0.24 });
  b.box(24.7, 0.14, 14.7, "#f4f1e9", 0, -0.13, 0, { round: 0.05 });
  b.box(23.8, 0.03, 2.4, "#f3efe6", 0, 0, 0, { round: 0.01 });
  for (const room of rooms) {
    b.box(room.x1 - room.x0 - 0.1, 0.03, room.z1 - room.z0 - 0.1, floors[room.id], (room.x0 + room.x1) / 2, 0, (room.z0 + room.z1) / 2, { round: 0.01 });
  }
  for (const x of [-8, 8]) b.box(2.6, 0.05, 5, "#f6f2ea", x, -0.13, 9.6, { round: 0.02 });

  // Dış duvarlar: arka yüksek, ön alçak ki içerisi görünsün
  wall(b, true, -7, -12, 12, 2.3);
  wall(b, false, -12, -7, 7);
  wall(b, false, 12, -7, 7);
  wall(b, true, 7, -12, 12, 0.55);
  // İç duvarlar
  wall(b, true, -1.25, -12, 12);
  wall(b, true, 1.25, -12, 12);
  for (const x of [-4, 4]) {
    wall(b, false, x, -7, -1.25);
    wall(b, false, x, 1.25, 7, 1.1);
  }

  for (const [x, z, s] of [[-13.9, 9.4, 1.15], [-13.6, 4.6, 0.95], [-13.8, -3.4, 1.1], [13.8, 9.6, 1.1], [13.9, 2.2, 0.95], [13.7, -5.2, 1.15], [-3.6, 10.6, 0.9], [4.2, 10.4, 1]]) tree(b, x, z, s);
  for (const x of [-2.4, -0.8, 0.8, 2.4]) b.ball(0.42, x % 1.6 ? palette.leaf : palette.leafDark, x, 0.1, 8.1);

  // Tabela
  b.box(4.4, 1.5, 0.2, palette.white, 0, 0.25, 9.3, { round: 0.08 });
  for (const x of [-1.6, 1.6]) b.box(0.16, 0.5, 0.16, palette.steel, x, -0.12, 9.3);
  group.add(b.build(materials.paint));

  const sign = new Screen(4.1, 1.24, 660);
  sign.draw((c, w, h) => {
    c.fillStyle = palette.white;
    c.fillRect(0, 0, w, h);
    c.fillStyle = palette.primary;
    c.beginPath();
    c.roundRect(60, 42, 116, 116, 28);
    c.fill();
    c.strokeStyle = palette.white;
    c.lineWidth = 9;
    c.lineCap = c.lineJoin = "round";
    c.translate(60, 42);
    c.scale(2.9, 2.9);
    c.lineWidth = 3;
    c.stroke(new Path2D("M6 21h6.5c2 0 2.200-9.500 7.500-9.500 3.400 0 5 1.800 5 4 0 6-10 3.400-10 9.400 0 2.300 1.900 3.900 5 3.900 5.300 0 5.500-7.800 7.500-7.800H34"));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = palette.ink;
    c.font = font(104);
    c.textBaseline = "middle";
    c.fillText(brand, 214, h / 2 + 6);
  });
  sign.mesh.position.set(0, 1, 9.41);
  group.add(sign.mesh);

  // Kayar cam kapılar
  const panel = new THREE.BoxGeometry(DOOR / 2, 1.42, 0.06);
  const doors = doorSpots.map((spot) => {
    const door = new THREE.Group();
    door.position.set(spot.x, 0.74, spot.z);
    if (!spot.alongX) door.rotation.y = Math.PI / 2;
    const panels = [-1, 1].map((side) => {
      const mesh = new THREE.Mesh(panel, materials.glass);
      mesh.position.x = (side * DOOR) / 4;
      door.add(mesh);
      return mesh;
    });
    group.add(door);
    return { spot, panels };
  });

  /** Hasta yaklaşınca kapı iki yana açılır. */
  function openDoors(x: number, z: number) {
    for (const { spot, panels } of doors) {
      const open = smooth(clamp(2.1 - Math.hypot(spot.x - x, spot.z - z)));
      panels.forEach((mesh, i) => { mesh.position.x = (i ? 1 : -1) * (DOOR / 4 + open * DOOR * 0.46); });
    }
  }
  return { group, openDoors, dispose: () => sign.dispose() };
}
