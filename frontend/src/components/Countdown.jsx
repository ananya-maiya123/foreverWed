import { useEffect, useState } from "react";

function diff(target) {
  const now = new Date().getTime();
  const t = new Date(target).getTime();
  let d = Math.max(0, t - now);
  const days = Math.floor(d / 86400000); d -= days * 86400000;
  const hours = Math.floor(d / 3600000); d -= hours * 3600000;
  const mins = Math.floor(d / 60000); d -= mins * 60000;
  const secs = Math.floor(d / 1000);
  return { days, hours, mins, secs };
}

export default function Countdown({ date, light = true }) {
  const [time, setTime] = useState(() => (date ? diff(date) : null));

  useEffect(() => {
    if (!date) return;
    const id = setInterval(() => setTime(diff(date)), 1000);
    return () => clearInterval(id);
  }, [date]);

  if (!date || !time) return null;

  const items = [
    { label: "Days", value: time.days },
    { label: "Hours", value: time.hours },
    { label: "Minutes", value: time.mins },
    { label: "Seconds", value: time.secs },
  ];

  const color = light ? "text-white" : "text-wed-ink";
  const sub = light ? "text-white/70" : "text-wed-muted";

  return (
    <div data-testid="countdown" className="flex items-center justify-center gap-5 sm:gap-9">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col items-center">
          <span className={`font-display font-light tabular-nums text-4xl sm:text-6xl ${color}`}>
            {String(it.value).padStart(2, "0")}
          </span>
          <span className={`mt-1 text-[10px] sm:text-xs uppercase tracking-[0.25em] ${sub}`}>{it.label}</span>
        </div>
      ))}
    </div>
  );
}
