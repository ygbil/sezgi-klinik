/*
  Gezinin verisi: odaların yeri, hastanın izlediği yol ve kameranın bakışı.
  Ölçüler metre gibi düşünülebilir. x sağa, z izleyiciye doğru artar.
*/
export const rooms = [
  { id: "reception", x0: -12, x1: -4, z0: 1.25, z1: 7 },
  { id: "waiting", x0: -4, x1: 4, z0: 1.25, z1: 7 },
  { id: "exam", x0: -12, x1: -4, z0: -7, z1: -1.25 },
  { id: "lab", x0: -4, x1: 4, z0: -7, z1: -1.25 },
  { id: "imaging", x0: 4, x1: 12, z0: -7, z1: -1.25 },
  { id: "pharmacy", x0: 4, x1: 12, z0: 1.25, z1: 7 },
] as const;

/** Hastanın geçtiği noktalar. `stop` olanlarda durur, `look` baktığı yerdir. */
export const route: { at: [number, number]; stop?: boolean; look?: [number, number] }[] = [
  { at: [-8, 9.6], stop: true, look: [-8, 0] },
  { at: [-8, 5.4] },
  { at: [-7.3, 4], stop: true, look: [-8.2, 2.2] },
  { at: [-5.6, 4.2] },
  { at: [-3, 4.2] },
  { at: [-0.6, 3.5], stop: true, look: [2.4, 1.6] },
  { at: [0, 2.2] },
  { at: [0, -0.45] },
  { at: [-8.4, -0.45] },
  { at: [-8.4, -2.4] },
  { at: [-8, -3.7], stop: true, look: [-10.6, -4.6] },
  { at: [-7.6, -2.4] },
  { at: [-7.6, 0.45] },
  { at: [-0.4, 0.45] },
  { at: [-0.4, -2] },
  { at: [0, -3], stop: true, look: [0, -7] },
  { at: [0.4, -2] },
  { at: [0.4, 0.45] },
  { at: [7.6, 0.45] },
  { at: [7.6, -1.6] },
  { at: [6.9, -3.1], stop: true, look: [8.4, -5] },
  { at: [8.4, -1.6] },
  { at: [8.4, 2.4] },
  { at: [8.4, 4.1], stop: true, look: [12, 4.1] },
  { at: [8, 5.6] },
  { at: [8, 9.6], stop: true, look: [8, 20] },
];

/** Kamera: baktığı nokta, yatay açı, yükseklik açısı, sığdırılacak yarı genişlik ve yarı yükseklik */
export type Pose = { x: number; y: number; z: number; turn: number; tilt: number; halfW: number; halfH: number };

const overview: Pose = { x: 0, y: 0, z: 0.6, turn: -0.42, tilt: 0.72, halfW: 15.4, halfH: 8.6 };

export const poses: Pose[] = [
  overview,
  { x: -8, y: 0.8, z: 3.6, turn: 0.3, tilt: 0.66, halfW: 4.7, halfH: 3.4 },
  { x: 0.2, y: 0.8, z: 3.7, turn: -0.28, tilt: 0.7, halfW: 4.8, halfH: 3.4 },
  { x: -8, y: 0.8, z: -4.4, turn: 0.26, tilt: 0.74, halfW: 4.7, halfH: 3.3 },
  { x: 0, y: 0.8, z: -4.6, turn: -0.2, tilt: 0.7, halfW: 4.7, halfH: 3.3 },
  { x: 8, y: 0.8, z: -4.3, turn: -0.3, tilt: 0.82, halfW: 4.7, halfH: 3.4 },
  { x: 8.6, y: 0.8, z: 3.9, turn: -0.42, tilt: 0.66, halfW: 4.6, halfH: 3.4 },
  { ...overview, turn: 0.42 },
];
