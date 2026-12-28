import { DoorOpen, FileHeart } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

const icons = [DoorOpen, FileHeart];

/** Kapağın altındaki ince bilgi şeridi */
export function Strip({ t }: { t: Dictionary["strip"] }) {
  return (
    <div className="page-container flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-5">
      <p className="eyebrow">{t.label}</p>
      <ul className="flex gap-9">
        {t.stats.map(({ value, text }, i) => {
          const Icon = icons[i];
          return (
            <li key={text} className="flex items-center gap-2.5">
              <Icon aria-hidden="true" size={22} className="text-primary" />
              <span className="text-sm leading-tight text-body"><strong className="block text-base text-ink">{value}</strong>{text}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <p className="text-sm text-body">{t.devicesLabel}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 font-display text-lg text-[#4b534d]">
          {t.devices.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </div>
    </div>
  );
}
