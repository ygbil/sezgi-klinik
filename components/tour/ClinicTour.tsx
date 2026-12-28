"use client";

import { Check, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { Dictionary, Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import type { createTour } from "./scene";

type Props = { locale: Locale; t: Dictionary["tourPage"]; page: Dictionary["pages"]["tour"]; cta: string };
type Status = "idle" | "running" | "done";

const STEPS = 8; // giriş + 6 oda + çıkış
/** Hasta ilerledikçe değişen örnek değerler */
const waitByStep = [7, 6, 5, 6, 4, 4, 3, 3];
const busyByStep = [3, 4, 4, 5, 5, 5, 4, 3];

const card = "pointer-events-auto rounded-photo border border-white bg-white/92 shadow-[0_18px_50px_rgb(18_42_29/0.16)] backdrop-blur-md";

export function ClinicTour({ locale, t, page, cta }: Props) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef<(HTMLAnchorElement | null)[]>([]);
  const tour = useRef<ReturnType<typeof createTour> | null>(null);

  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [ticket, setTicket] = useState(27);
  const [status, setStatus] = useState<Record<number, Status>>({});

  function run(stop: number) {
    if (!tour.current) return;
    tour.current.play(stop);
    setStatus((s) => ({ ...s, [stop]: "running" }));
    if (stop === 2) setTicket((n) => (n < 99 ? n + 1 : 1));
  }

  // 3D kod yalnızca bu sayfada ve ziyaretçi sayfayı kullanmaya başlayınca iner
  useEffect(() => {
    const section = root.current!;
    const surface = canvas.current!;
    let cancelled = false;
    let cleanup = () => {};

    async function start() {
      stopWaiting();
      try {
        const { createTour } = await import("./scene");
        await Promise.all([document.fonts.load('600 32px "Inter Variable"'), document.fonts.load('122px "Marcellus"')]);
        if (cancelled) return;
        tour.current = createTour(surface, {
          brand: site.name,
          texts: t.screens,
          live: { ticket: "A-27", wait: waitByStep[0] },
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          pins: pins.current,
          onFinish: (stop) => setStatus((s) => ({ ...s, [stop]: "done" })),
          onPick: (stop) => document.getElementById(t.rooms[stop - 1].id)?.scrollIntoView(),
        });
      } catch {
        return; // WebGL yoksa ya da 3D kod inmezse yedek görsel ekranda kalır
      }
      const scene = tour.current;
      const resize = () => scene.resize(surface.clientWidth, surface.clientHeight);
      const onScroll = () => scene.setProgress(progressOf(section));
      const sizeWatcher = new ResizeObserver(resize);
      const viewWatcher = new IntersectionObserver(([entry]) => scene.run(entry.isIntersecting));
      onScroll();
      resize();
      sizeWatcher.observe(surface);
      viewWatcher.observe(surface);
      window.addEventListener("scroll", onScroll, { passive: true });
      setReady(true);
      cleanup = () => {
        sizeWatcher.disconnect();
        viewWatcher.disconnect();
        window.removeEventListener("scroll", onScroll);
        scene.dispose();
        tour.current = null;
        setReady(false);
      };
    }

    const signals = ["scroll", "pointermove", "pointerdown", "keydown"] as const;
    const timer = window.setTimeout(start, 4000);
    const stopWaiting = () => {
      window.clearTimeout(timer);
      signals.forEach((name) => window.removeEventListener(name, start));
    };
    signals.forEach((name) => window.addEventListener(name, start, { passive: true }));

    return () => {
      cancelled = true;
      stopWaiting();
      cleanup();
    };
  }, [t]);

  // Hangi adımdayız?
  useEffect(() => {
    const onScroll = () => setActive(Math.min(STEPS - 1, Math.max(0, Math.round(progressOf(root.current!) - 0.1))));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Odaya ilk varışta sistem kendiliğinden bir kez çalışır
  useEffect(() => {
    if (!ready || active < 1 || active > 6 || status[active]) return;
    const timer = window.setTimeout(() => run(active), 700);
    return () => window.clearTimeout(timer);
  }, [ready, active, status]);

  useEffect(() => {
    tour.current?.setLive({ ticket: `A-${ticket}`, wait: waitByStep[active] });
  }, [ready, active, ticket]);

  const live = [
    { label: t.live.wait, value: `~${waitByStep[active]} ${t.live.minutes}` },
    { label: t.live.busy, value: `${busyByStep[active]}/6` },
    { label: t.live.next, value: `A-${ticket}` },
  ];

  return (
    <section ref={root} aria-label={t.stepsLabel} className="relative scroll-mt-[var(--header)]">
      <div className="tour-sky tour-screen overflow-hidden">
        <picture>
          <source media="(min-width: 64rem)" srcSet="/images/tour-desktop.webp" />
          <img src="/images/tour-mobile.webp" alt={t.poster} width={780} height={1536}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${ready ? "opacity-0" : ""}`} />
        </picture>
        <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full transition-opacity duration-500 ${ready ? "" : "opacity-0"}`} />

        {/* Genel görünümde odaların üstündeki numaralar */}
        <ul aria-label={t.roomsLabel} className={ready ? "" : "hidden"}>
          {t.rooms.map((room, i) => (
            <li key={room.id}>
              <a
                ref={(el) => { pins.current[i] = el; }}
                href={`#${room.id}`}
                className="group invisible absolute top-0 left-0 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border-2 border-white bg-primary px-2 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-teal lg:px-4"
              >
                <span aria-hidden="true">{i + 1}</span>
                <span className="sr-only lg:not-sr-only">{room.name}</span>
              </a>
            </li>
          ))}
        </ul>

        {/* Canlı durum */}
        <div className={`absolute inset-x-0 top-3 lg:top-6 ${active === 0 ? "hidden" : ""}`}>
          <div className="page-container flex justify-center lg:justify-end">
            <dl aria-label={t.live.label} className="flex gap-4 rounded-control bg-white/85 px-4 py-2.5 text-sm backdrop-blur-md lg:gap-7 lg:px-5">
              {live.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-body">{label}</dt>
                  <dd className="font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
              <div className="self-center max-[22rem]:hidden">
                <dt className="sr-only">{t.live.label}</dt>
                <dd className="text-xs text-body">{t.live.sample}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Masaüstünde oda seçici */}
        <nav aria-label={t.roomsLabel} className={`absolute inset-x-0 bottom-5 z-10 hidden justify-center transition-opacity lg:flex ${active === 0 ? "invisible opacity-0" : ""}`}>
          <ol className="flex rounded-control bg-white/90 p-1 backdrop-blur-md">
            {t.rooms.map((room, i) => (
              <li key={room.id}>
                <a
                  href={`#${room.id}`}
                  aria-current={active === i + 1 ? "step" : undefined}
                  className={`flex h-11 items-center gap-2 rounded-[0.3rem] px-4 text-sm font-medium transition-colors ${active === i + 1 ? "bg-primary text-white" : "hover:bg-mist"}`}
                >
                  <span aria-hidden="true" className="tabular-nums opacity-70">{i + 1}</span>
                  {room.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <ol className="pointer-events-none relative -mt-[calc(100svh-var(--header))]">
        <li className="tour-step">
          <div className="page-container tour-screen flex flex-col items-center pt-7 text-center lg:pt-8">
            <h1 className="max-w-2xl font-classic text-page text-primary">{page.title}</h1>
            <p className="mt-3 max-w-md text-body">{page.text}</p>
            <ButtonLink href={`#${t.rooms[0].id}`} className="pointer-events-auto mt-5">{t.start}</ButtonLink>
          </div>
        </li>

        {t.rooms.map((room, i) => {
          const stop = i + 1;
          const state = status[stop] ?? "idle";
          return (
            <li key={room.id} id={room.id} className="tour-step">
              <div className="page-container tour-screen flex items-end pb-4 lg:items-center lg:pb-0">
                <article className={`${card} w-full p-5 sm:max-w-md max-lg:mx-auto lg:max-w-sm lg:p-8`}>
                  <p className="text-sm font-medium text-teal">{t.room} {stop}/6: {room.name}</p>
                  <h2 className="mt-1 font-classic text-2xl leading-tight lg:mt-2 lg:text-[2rem]">{room.title}</h2>
                  <p className="mt-2 text-[0.95rem] text-body lg:mt-3 lg:text-base">{room.text}</p>
                  <div className={`mt-4 items-center justify-between gap-3 border-t border-line pt-4 lg:mt-6 ${ready ? "flex" : "hidden"}`}>
                    <div>
                      <p className="text-sm font-semibold">{room.system}</p>
                      <p role="status" className="flex items-center gap-1.5 text-sm text-body">
                        {state === "done" && <Check aria-hidden="true" size={16} className="text-teal" />}
                        {state === "idle" ? t.idle : room[state]}
                      </p>
                    </div>
                    <Button variant="light" disabled={state === "running"} onClick={() => run(stop)}
                      aria-label={`${room.system}: ${state === "done" ? t.again : t.run}`} className="shrink-0 px-4">
                      {state === "done" ? <RotateCcw aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
                      {t.run}
                    </Button>
                  </div>
                </article>
              </div>
            </li>
          );
        })}

        <li className="tour-step">
          <div className="page-container tour-screen flex items-end pb-4 lg:items-center lg:pb-0">
            <article className={`${card} w-full p-5 sm:max-w-md max-lg:mx-auto lg:max-w-sm lg:p-8`}>
              <h2 className="font-classic text-2xl lg:text-[2rem]">{t.exit.title}</h2>
              <p className="mt-2 text-body lg:mt-3">{t.exit.text}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <ButtonLink href={`/${locale}/appointment`}>{cta}</ButtonLink>
                <Button variant="light" onClick={() => root.current?.scrollIntoView()}>{t.exit.again}</Button>
              </div>
            </article>
          </div>
        </li>
      </ol>
    </section>
  );
}

/** 0: giriş, 1-6: odalar, 7: çıkış. Adımların hepsi aynı yükseklikte. */
function progressOf(section: HTMLElement) {
  const header = parseFloat(getComputedStyle(section).scrollMarginTop);
  return (header - section.getBoundingClientRect().top) / (section.offsetHeight / STEPS);
}
