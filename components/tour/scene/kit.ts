import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Renkler globals.css'teki stil rehberiyle aynı aileden */
export const palette = {
  primary: "#2b6a55",
  soft: "#b9d3c5",
  tint: "#e3ebe4",
  ink: "#24302a",
  white: "#fffdf9",
  wall: "#fdfbf6",
  cap: "#7fa794",
  steel: "#cbd0c8",
  wood: "#d9b48a",
  leaf: "#6fa67f",
  leafDark: "#4c8763",
  coral: "#e08f73",
  mint: "#8fbfae",
  sand: "#edc887",
};

type Turn = { rx?: number; ry?: number; rz?: number };

/*
  Parça parça çizmek ekran kartını yorar. Bu sınıf bütün sabit parçaları
  toplayıp tek modele birleştirir; renk, parçanın köşe noktalarına yazılır.
*/
export class Builder {
  private parts: THREE.BufferGeometry[] = [];

  add(geometry: THREE.BufferGeometry, color: string, x: number, y: number, z: number, { rx = 0, ry = 0, rz = 0 }: Turn = {}) {
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    part.deleteAttribute("uv");
    part.applyMatrix4(
      new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)),
    );
    const { r, g, b } = new THREE.Color(color);
    const count = part.attributes.position.count;
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) data.set([r, g, b], i * 3);
    part.setAttribute("color", new THREE.BufferAttribute(data, 3));
    this.parts.push(part);
    return this;
  }

  /** Kutu: y, kutunun ALT kenarıdır; böylece eşyayı yere koymak kolay olur. */
  box(w: number, h: number, d: number, color: string, x: number, y: number, z: number, turn: Turn & { round?: number } = {}) {
    const round = Math.min(turn.round ?? 0.05, w / 2.1, h / 2.1, d / 2.1);
    return this.add(new RoundedBoxGeometry(w, h, d, 2, round), color, x, y + h / 2, z, turn);
  }

  cylinder(radius: number, h: number, color: string, x: number, y: number, z: number, turn: Turn & { top?: number } = {}) {
    return this.add(new THREE.CylinderGeometry(turn.top ?? radius, radius, h, 28), color, x, y + h / 2, z, turn);
  }

  ball(radius: number, color: string, x: number, y: number, z: number) {
    return this.add(new THREE.SphereGeometry(radius, 22, 16), color, x, y, z);
  }

  capsule(radius: number, h: number, color: string, x: number, y: number, z: number, turn: Turn = {}) {
    return this.add(new THREE.CapsuleGeometry(radius, Math.max(0.01, h - radius * 2), 6, 16), color, x, y + h / 2, z, turn);
  }

  build(material: THREE.Material) {
    const mesh = new THREE.Mesh(mergeGeometries(this.parts), material);
    this.parts.forEach((part) => part.dispose());
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

export type Materials = ReturnType<typeof createMaterials>;

export const createMaterials = () => ({
  paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }),
  glass: new THREE.MeshStandardMaterial({ color: "#a8cdbf", transparent: true, opacity: 0.34, roughness: 0.1, depthWrite: false }),
  glow: new THREE.MeshStandardMaterial({ color: palette.primary, emissive: palette.primary, emissiveIntensity: 0.15 }),
  beam: new THREE.MeshBasicMaterial({ color: palette.primary, transparent: true, opacity: 0 }),
});

/** 3D sahnedeki ekran: üzerine normal 2D çizim yapılan bir yüzey */
export class Screen {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private context: CanvasRenderingContext2D;
  private texture: THREE.CanvasTexture;

  constructor(w: number, h: number, private pixels = 360) {
    const canvas = document.createElement("canvas");
    canvas.width = pixels;
    canvas.height = Math.round((pixels * h) / w);
    this.context = canvas.getContext("2d")!;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false }));
  }

  draw(paint: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    const { width, height } = this.context.canvas;
    this.context.save();
    this.context.clearRect(0, 0, width, height);
    paint(this.context, width, height);
    this.context.restore();
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}

export const font = (size: number, weight = 600) => `${weight} ${size}px "Inter Variable", system-ui, sans-serif`;
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
