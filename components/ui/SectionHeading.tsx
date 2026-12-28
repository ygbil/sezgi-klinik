/** Bölüm başlığı: küçük üst yazı, başlık ve açıklama. Bütün bölümler aynısını kullanır. */
export function SectionHeading({
  id, eyebrow, title, text, center = false, classic = false,
}: {
  id: string; eyebrow?: string; title: string; text?: string;
  /** Ortalı ya da sola yaslı */
  center?: boolean;
  /** İç sayfalardaki Marcellus başlık */
  classic?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id} className={`mt-2 text-title ${classic ? "font-classic text-ink" : "font-display text-primary"}`}>{title}</h2>
      {text && <p className="mt-2 text-body">{text}</p>}
    </div>
  );
}
