import { CheckCircle2 } from "lucide-react";
import ThemeScene from "@/components/ThemeScenes";
import { EVENTS } from "@/lib/events";
import { themeOf } from "@/lib/themes";

export const choiceCard = (selected) => `text-left rounded-2xl border-2 overflow-hidden bg-white transition-all disabled:opacity-50 ${selected ? "border-wed-accent ring-2 ring-wed-accent/30" : "border-wed-line hover:border-wed-accent/50"}`;

export default function EventChoice({ current, onPick }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {EVENTS.map((e) => {
        const t = themeOf(e.theme), selected = current === e.key;
        return (
          <button key={e.key} type="button" data-testid={`event-${e.key}`} aria-pressed={selected} onClick={() => onPick(e.key)} className={choiceCard(selected)}>
            <div className="relative h-32 sm:h-36"><ThemeScene theme={t.key} colors={t.scene} /></div>
            <div className="px-4 py-3 min-h-14 flex items-center justify-between gap-1"><span>{e.plural}</span>{selected && <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-wed-accent" />}</div>
          </button>
        );
      })}
    </div>
  );
}
