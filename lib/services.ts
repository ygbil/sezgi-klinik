/*
  Hizmetlerin dilden bağımsız bilgileri. Metinleri dictionaries/ altında,
  aynı `id` ile durur. Yeni hizmet eklemek için iki yere de satır ekle.
  room: 3D turda hizmetin geçtiği oda, doctor: ekipteki sırası
*/
export const services = [
  { id: "skin-analysis", image: "/images/skin-analysis.webp", wide: "/images/skin-analysis.webp", detail: "/images/exam-face.webp", room: "imaging", doctor: 0 },
  { id: "mole-tracking", image: "/images/mole.webp", wide: "/images/mole-wide.webp", detail: "/images/mole-detail.webp", room: "imaging", doctor: 0 },
  { id: "laser", image: "/images/laser.webp", wide: "/images/laser.webp", detail: "/images/about-laser.webp", room: "exam", doctor: 1 },
  { id: "skin-care", image: "/images/skin-care.webp", wide: "/images/skin-care.webp", detail: "/images/exam-care.webp", room: "exam", doctor: 1 },
  { id: "hair", image: "/images/hair.webp", wide: "/images/hair-wide.webp", detail: "/images/hair-detail.webp", room: "lab", doctor: 2 },
  { id: "dental", image: "/images/dental.webp", wide: "/images/dental.webp", detail: "/images/dental-detail.webp", room: "exam", doctor: 3 },
] as const;

export type ServiceId = (typeof services)[number]["id"];
export const isService = (id: string): id is ServiceId => services.some((s) => s.id === id);
export const getService = (id: ServiceId) => services.find((s) => s.id === id)!;
