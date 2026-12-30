// Each theme has its own drawing, frame and ornament. Emerald uses the palace in Scene.jsx.
import { OCCASION_ORNAMENTS, OCCASION_SCENES } from "@/components/OccasionScenes";
import WeddingScene, { WEDDING_ORNAMENT } from "@/components/WeddingScene";
import { EVENT_ORNAMENTS, EVENT_SCENES } from "@/components/EventScenes";
import Scene, { ArchFrames, Leaf, Lotus, Palace, V, range } from "@/components/Scene";

// Sizes follow the smaller side of the picture (cqmin), from a thumbnail to a full screen.
const size = (width, min) => ({ width: `max(${min}px, ${width}cqmin)` });
const around = (n) => range(n).map((i) => (i * 360) / n);

/* Romance Rose: ivory stationery, a gold frame and red roses */

export function RedRose({ x, y, r, turn = 0, white = false }) {
  const [deep, main, light] = white ? [V("b2"), V("b"), "#fff"] : [V("a2"), V("a"), V("a3")];
  const petals = (n, dist, rx, ry, fills, offset) => around(n).map((a, i) => (
    <ellipse key={a + offset} cy={-dist} rx={rx} ry={ry} transform={`rotate(${a + offset})`} fill={fills[i % fills.length]} />
  ));
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 50})`}>
      {petals(5, 25, 28, 24, [deep], 0)}
      {petals(5, 24, 24, 20, [main], 6)}
      {petals(5, 15, 20, 15, [deep], 40)}
      {petals(5, 15, 17, 12, [light, main], 44)}
      <circle r="14" fill={deep} /><circle r="11.5" fill={main} />
      <path d="M-9 -2A9.5 9.5 0 0 1 8 -5.5M9 1A9.5 9.5 0 0 1 -7 7M-4.5 1.5A4.6 4.6 0 1 1 4 1.6" fill="none" stroke={deep} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

function Bouquet({ className, width, min, small }) {
  const leaves = [[60, 176, 80], [150, 80, 20], [214, 52, 14], [40, 230, 100], [118, 128, 50], [262, 26, -6], [22, 280, 88], [176, 100, 60], [84, 208, 40]];
  const roses = [[248, 34, 21], [30, 246, 22], [190, 40, 31], [40, 182, 32, 40, true], [128, 98, 30, 20, true], [122, 44, 43, 10], [46, 112, 44, 60], [58, 44, 56, 30]];
  return (
    <svg viewBox="0 0 320 320" className={`absolute w-36 h-auto overflow-visible ${className}`} style={size(width, min)}>
      {!small && <path d="M60 60C160 30 230 40 306 14M60 60C30 160 40 230 14 306" fill="none" stroke={V("leaf2")} strokeWidth="4" strokeLinecap="round" />}
      {leaves.slice(0, small ? 5 : 9).map(([x, y, t]) => <Leaf key={t} x={x} y={y} turn={t} size={1.5} />)}
      {roses.slice(small ? 4 : 0).map(([x, y, r, turn, white]) => <RedRose key={x} x={x} y={y} r={r} turn={turn} white={white} />)}
      {!small && [[290, 24], [22, 296], [270, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={V("a")} />)}
    </svg>
  );
}

function PaperFrame({ w, h, m, c, className }) {
  const ring = (i, s) => `M${i + s} ${i}H${w - i - s}A${s} ${s} 0 0 0 ${w - i} ${i + s}V${h - i - s}A${s} ${s} 0 0 0 ${w - i - s} ${h - i}H${i + s}A${s} ${s} 0 0 0 ${i} ${h - i - s}V${i + s}A${s} ${s} 0 0 0 ${i + s} ${i}Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={`absolute inset-0 h-full w-full ${className}`} fill="none">
      <path d={ring(m, c)} stroke={V("gold2")} strokeWidth="3" /><path d={ring(m + 8, c)} stroke={V("gold")} strokeWidth="1.5" />
    </svg>
  );
}

const Romance = ({ frame }) => (
  <>
    <svg className="absolute inset-0 h-full w-full">
      <defs>
        <pattern id="damask" width="80" height="96" patternUnits="userSpaceOnUse">
          {[[40, 48], [0, 0], [80, 0], [0, 96], [80, 96]].map(([x, y]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y})`} fill={V("gold")} opacity=".17">
              <path d="M0 -40C14 -24 14 -12 0 0C-14 -12 -14 -24 0 -40ZM0 40C14 24 14 12 0 0C-14 12 -14 24 0 40Z" />
              <path d="M4 -2C16 -22 32 -16 28 0C32 16 16 22 4 2ZM-4 -2C-16 -22 -32 -16 -28 0C-32 16 -16 22 -4 2Z" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#damask)" />
    </svg>
    {frame && <PaperFrame w={400} h={820} m={16} c={30} className="@wide:hidden" />}
    {frame && <PaperFrame w={1400} h={820} m={30} c={52} className="hidden @wide:block" />}
    <Bouquet width={46} min={70} className="top-0 left-0" />
    <Bouquet width={46} min={70} className="bottom-0 right-0 rotate-180" />
    <Bouquet width={25} min={38} small className="top-0 right-0 rotate-90" />
    <Bouquet width={25} min={38} small className="bottom-0 left-0 -rotate-90" />
  </>
);

/* Midnight Gold: art deco, with hanging stars */

export const star = (x, y, r) => `M${x} ${y - r}L${x + r * 0.22} ${y - r * 0.22}L${x + r} ${y}L${x + r * 0.22} ${y + r * 0.22}L${x} ${y + r}L${x - r * 0.22} ${y + r * 0.22}L${x - r} ${y}L${x - r * 0.22} ${y - r * 0.22}Z`;

function DecoFrame({ w, h, m, s, className }) {
  const steps = (i, k) => {
    const L = i, R = w - i, T = i, B = h - i;
    return `M${L + 2 * k} ${T}H${R - 2 * k}V${T + k}H${R - k}V${T + 2 * k}H${R}V${B - 2 * k}H${R - k}V${B - k}H${R - 2 * k}V${B}H${L + 2 * k}V${B - k}H${L + k}V${B - 2 * k}H${L}V${T + 2 * k}H${L + k}V${T + k}H${L + 2 * k}Z`;
  };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={`absolute inset-0 h-full w-full ${className}`} fill="none" stroke={V("gold")}>
      <path d={steps(m, s)} strokeWidth="3" /><path d={steps(m + 8, s)} strokeWidth="1.2" /><path d={steps(m + 14, s)} strokeWidth="1.2" opacity=".6" />
    </svg>
  );
}

function Sunburst() {
  const ray = (a, r, half) => {
    const p = (deg, d) => `${800 + d * Math.cos((deg * Math.PI) / 180)} ${430 - d * Math.sin((deg * Math.PI) / 180)}`;
    return `M${p(a - half, 96)}L${p(a, r)}L${p(a + half, 96)}Z`;
  };
  const fan = (x, r, k) => (
    <g key={`${x} ${r}`}>
      <circle cx={x} cy="430" r={r} fill={V("near")} stroke={V("gold")} strokeWidth="4" />
      {[0.78, 0.56, 0.34].map((f) => <circle key={f} cx={x} cy="430" r={r * f} fill={f === 0.34 ? V("gold") : "none"} stroke={V("gold2")} strokeWidth="3" />)}
      {range(9).map((i) => { const a = (i * Math.PI) / 8; return <path key={i} d={`M${x + r * 0.34 * Math.cos(a)} ${430 - r * 0.34 * Math.sin(a)}L${x + r * Math.cos(a)} ${430 - r * Math.sin(a)}`} stroke={V("gold2")} strokeWidth="2" opacity={k} />; })}
    </g>
  );
  return (
    <svg viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax meet" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[max(100%,56rem)] max-w-none h-[clamp(70px,29%,380px)] overflow-visible">
      {range(37).map((i) => <path key={i} d={ray(i * 5, i % 2 ? 330 : i % 4 ? 270 : 400, 1.5)} fill={V(i % 2 ? "gold2" : "gold")} opacity={i % 2 ? 0.75 : 1} />)}
      {range(29).map((i) => fan(800 + (i - 14) * 230 + 115, 92, 1))}
      {range(29).map((i) => fan(800 + (i - 14) * 230, 120, 1))}
      <circle cx="800" cy="430" r="150" fill={V("near")} stroke={V("gold")} strokeWidth="6" />
      <circle cx="800" cy="430" r="126" fill={V("gold")} /><circle cx="800" cy="430" r="112" fill={V("b2")} />
      <path d={star(800, 378, 40)} fill={V("gold")} />
    </svg>
  );
}

const Midnight = ({ frame }) => (
  <>
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      {/* none behind the words */}
      {range(130).filter((i) => { const x = (i * 397) % 1000, y = (i * 239 + ((i * i) % 83)) % 760; return x < 230 || x > 770 || y < 170 || y > 640; }).map((i) => <circle key={i} cx={(i * 397) % 1000} cy={(i * 239 + ((i * i) % 83)) % 760} r={0.9 + (i % 4) * 0.5} fill={V("stone")} opacity={0.35 + (i % 3) * 0.25} />)}
    </svg>
    {frame && <DecoFrame w={400} h={820} m={12} s={13} className="@wide:hidden" />}
    {frame && <DecoFrame w={1400} h={820} m={22} s={22} className="hidden @wide:block" />}
    <Sunburst />
    {["left-[7%]", "right-[7%] -scale-x-100"].map((side) => (
      <svg key={side} viewBox="0 0 200 260" className={`absolute top-0 w-28 h-auto ${side}`} style={size(25, 36)}>
        {[[30, 150, 15], [72, 86, 10], [150, 60, 9], [186, 104, 12]].map(([x, y, r]) => (
          <g key={x}><path d={`M${x} 0V${y - r}`} stroke={V("gold")} strokeWidth="1.5" /><path d={star(x, y, r * 1.6)} fill={V("gold")} /></g>
        ))}
        <path d="M112 0V122" stroke={V("gold")} strokeWidth="1.5" /><path d="M126 120A38 38 0 1 0 146 180A31 31 0 1 1 126 120Z" fill={V("gold")} />
      </svg>
    ))}
  </>
);

/* Coastal Blue: a white palace on the water, by day */

function Sea() {
  const wave = (y, amp, len, shift) => {
    let d = `M${-3200 + shift} ${y}`;
    for (let x = -3200 + shift; x < 4900; x += len) d += `q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`;
    return `${d}V480H-3200Z`;
  };
  const tower = (x, w, h, dome) => (
    <g key={x}>
      <path d={`M${x - w / 2} ${262 - h}h${w}v${h}h${-w}Z`} fill={V("stone")} /><path d={`M${x + w * 0.2} ${262 - h}h${w * 0.3}v${h}h${-w * 0.3}Z`} fill={V("stone2")} />
      <path d={`M${x - dome / 2} ${262 - h}C${x - dome * 0.62} ${262 - h - dome * 0.6} ${x - dome * 0.1} ${262 - h - dome * 0.6} ${x} ${262 - h - dome * 0.85}C${x + dome * 0.1} ${262 - h - dome * 0.6} ${x + dome * 0.62} ${262 - h - dome * 0.6} ${x + dome / 2} ${262 - h}Z`} fill={V("far")} />
      <path d={`M${x} ${262 - h - dome * 0.8}v${-dome * 0.2 - 8}`} stroke={V("gold2")} strokeWidth="3" /><path d={`M${x - dome * 0.58} ${260 - h}h${dome * 1.16}v6h${-dome * 1.16}Z`} fill={V("gold")} />
      {range(Math.max(1, Math.floor(h / 48))).map((k) => <path key={k} d={`M${x - 7} ${258 - k * 46}v-20a7 9 0 0 1 14 0v20Z`} fill={V("far2")} />)}
    </g>
  );
  return (
    <svg viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax meet" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[max(100%,56rem)] max-w-none h-[clamp(80px,33%,400px)] overflow-visible">
      <path d="M-3200 262C-1800 190 -900 210 -300 236S300 200 560 262ZM1040 262C1300 196 1700 200 2100 236S3300 180 4800 262Z" fill={V("hill")} />
      <path d="M-3200 258H4800V480H-3200Z" fill={V("mid2")} />
      {/* palace and its reflection */}
      <path d="M556 196H1044V262H556Z" fill={V("stone")} /><path d="M548 190H1052V198H548Z" fill={V("gold")} />
      {range(17).filter((i) => i !== 8).map((i) => <path key={i} d={`M${572 + i * 28} 258v-28a7 10 0 0 1 14 0v28Z`} fill={V("far2")} />)}
      {[tower(556, 40, 104, 44), tower(664, 46, 92, 56), tower(936, 46, 92, 56), tower(1044, 40, 104, 44), tower(800, 108, 128, 112)]}
      <path d="M774 262v-56a26 34 0 0 1 52 0v56Z" fill={V("far2")} stroke={V("gold")} strokeWidth="4" />
      <path d="M530 258H1070L1040 276H560Z" fill={V("stone2")} />
      <path d="M560 276H1040L1010 304H590ZM640 312H960L930 326H670Z" fill={V("stone")} opacity=".4" />
      <path d={wave(318, 9, 120, 0)} fill={V("mid")} />
      {/* a royal boat */}
      <g>
        <path d="M330 296V244M420 296V244" stroke={V("gold2")} strokeWidth="4" /><path d="M318 248C330 214 420 214 432 248Z" fill={V("b2")} /><path d="M375 222C400 222 426 230 432 248H392Z" fill={V("b")} />
        <path d="M318 246H432V253H318Z" fill={V("gold")} /><path d="M276 288C300 300 450 300 480 280C470 318 440 330 380 330S290 322 276 288Z" fill={V("stone")} /><path d="M284 304C330 316 430 314 472 298C462 322 436 330 380 330S298 324 284 304Z" fill={V("gold")} />
      </g>
      <path d={wave(346, 11, 150, 60)} fill={V("near2")} /><path d={wave(384, 12, 180, 20)} fill={V("near")} />
      {range(40).map((i) => <path key={i} d={`M${-2400 + i * 160} ${362 + (i % 3) * 22}q14 -7 28 0t28 0`} fill="none" stroke={V("stone")} strokeWidth="3" opacity=".5" strokeLinecap="round" />)}
    </svg>
  );
}

const Palm = ({ className }) => (
  <svg viewBox="0 0 320 300" className={`absolute top-0 w-36 h-auto overflow-visible ${className}`} style={size(44, 64)}>
    {[[4, 1.02], [24, 1.1], [46, 1.06], [68, 0.98], [90, 0.8]].map(([a, s], k) => (
      <g key={a} transform={`translate(-14 -16) rotate(${a}) scale(${s})`}>
        <path d="M0 0Q140 -26 280 26" fill="none" stroke={V("leaf2")} strokeWidth="5" />
        {range(17).map((i) => {
          const t = (i + 2) / 19, x = 280 * t, y = -52 * t * (1 - t) + 26 * t * t, l = 62 * Math.sin(Math.PI * (0.22 + t * 0.66));
          return <g key={i} transform={`translate(${x} ${y})`} fill={V(k % 2 ? "leaf" : "leaf2")}><path d={`M0 0Q${l * 0.5} ${-l * 0.34} ${l} ${-l * 0.66}Q${l * 0.3} ${-l * 0.62} -8 0Z`} /><path d={`M0 0Q${l * 0.56} ${l * 0.3} ${l * 0.9} ${l * 0.8}Q${l * 0.2} ${l * 0.6} -8 0Z`} /></g>;
        })}
      </g>
    ))}
  </svg>
);

const Coastal = ({ frame }) => (
  <>
    {/* The sun: tall on a phone, so it goes around the words */}
    <div className={`absolute inset-x-[4%] top-[12%] bottom-[30%] rounded-full bg-white/50 @wide:hidden ${frame ? "border border-[color:var(--s-gold2)] outline outline-1 -outline-offset-8 outline-[color:var(--s-gold2)]" : ""}`} />
    <svg viewBox="0 0 400 400" className="hidden @wide:block absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 w-80 h-auto overflow-visible" style={size(94, 120)}>
      <circle cx="200" cy="200" r="192" fill="#fff" opacity=".5" />
      {frame && <g fill="none" stroke={V("gold2")}><circle cx="200" cy="200" r="192" strokeWidth="1.6" /><circle cx="200" cy="200" r="185" strokeWidth=".8" /></g>}
    </svg>
    <svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-x-0 top-[12%] w-full h-[40%]" fill="none" stroke={V("far2")} strokeWidth="2.5" strokeLinecap="round">
      <path d="M150 210q10 -12 20 0q10 -12 20 0M200 180q7 -9 14 0q7 -9 14 0M800 190q10 -12 20 0q10 -12 20 0M862 224q7 -9 14 0q7 -9 14 0" />
    </svg>
    <Sea />
    <Palm className="left-0" /><Palm className="right-0 -scale-x-100" />
  </>
);

/* Blush Garden: blossom trees and lanterns at sunset */

export const Blossom = ({ x, y, r, turn = 0, tone = "a" }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 10})`}>
    {around(5).map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-7 -4 -6 -11 -1.6 -10.4L0 -9L1.6 -10.4C6 -11 7 -4 0 0Z" fill={V(tone)} />)}
    <circle r="2.6" fill={V("a2")} /><circle r="1.1" fill={V("gold")} />
  </g>
);

export function Lantern({ x, y, s = 1 }) {
  return (
    <g>
      <path d={`M${x} 0V${y}`} stroke={V("bark")} strokeWidth="1.6" />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cy="26" r="34" fill={V("glow")} opacity=".35" />
        <path d="M-5 0H5L13 9H-13ZM-11 44H11L6 51H-6Z" fill={V("gold2")} />
        <path d="M-13 9H13L16 27L11 44H-11L-16 27Z" fill={V("glow")} stroke={V("gold2")} strokeWidth="2.4" /><path d="M0 9V44M-16 27H16" stroke={V("gold2")} strokeWidth="1.6" />
        <path d="M0 51V64" stroke={V("a2")} strokeWidth="4" />
      </g>
    </g>
  );
}

const Branch = ({ className }) => {
  const at = [[30, 62], [62, 40], [92, 70], [120, 52], [150, 82], [178, 58], [206, 90], [236, 70], [262, 98], [290, 82], [318, 108], [44, 104], [28, 146], [66, 130], [46, 184], [84, 168], [30, 222], [70, 214], [52, 252], [110, 98], [140, 116], [186, 112], [18, 24], [84, 14], [136, 20], [190, 26], [244, 40]];
  return (
    <svg viewBox="0 0 350 300" className={`absolute top-0 w-40 h-auto overflow-visible ${className}`} style={size(54, 78)}>
      <Lantern x={122} y={120} s={1.05} /><Lantern x={214} y={100} s={0.8} />
      <path d="M-10 20C70 54 160 60 332 106M-6 24C30 90 36 160 54 262M96 56C124 90 140 104 164 124M190 72C214 60 236 56 262 40" fill="none" stroke={V("bark")} strokeWidth="6" strokeLinecap="round" />
      {at.map(([x, y], i) => <Leaf key={i} x={x} y={y} turn={i * 67} size={0.5} />)}
      {at.map(([x, y], i) => <g key={i}><Blossom x={x + 9} y={y - 9} r={13} turn={i * 31} tone="b" /><Blossom x={x} y={y} r={15 + (i % 3) * 3} turn={i * 47} tone={i % 3 ? "a" : "b"} /></g>)}
    </svg>
  );
};

function Garden() {
  const cypress = (x, y, h) => <g key={x}><path d={`M${x} ${y - h}C${x + h * 0.2} ${y - h * 0.5} ${x + h * 0.17} ${y} ${x} ${y}S${x - h * 0.2} ${y - h * 0.5} ${x} ${y - h}Z`} fill={V("leaf")} /><path d={`M${x} ${y - h}C${x + h * 0.2} ${y - h * 0.5} ${x + h * 0.17} ${y} ${x} ${y}Q${x + h * 0.07} ${y - h * 0.5} ${x} ${y - h}Z`} fill={V("leaf2")} /></g>;
  return (
    <svg viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax meet" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[max(100%,56rem)] max-w-none h-[clamp(75px,30%,390px)] overflow-visible">
      <path d="M-3200 300C-1800 170 -900 230 -200 250S420 170 800 214S1500 150 1900 230S3600 160 4800 280V480H-3200Z" fill={V("far")} />
      <path d="M-3200 330C-1500 250 -500 270 200 296S1200 260 1700 288S3600 250 4800 320V480H-3200Z" fill={V("mid")} />
      {range(18).map((i) => cypress(-1500 + i * 130, 320, 120 + (i % 3) * 26))}{range(18).map((i) => cypress(970 + i * 130, 320, 120 + ((i + 1) % 3) * 26))}
      {/* white rotunda */}
      <path d="M700 300h200v14h-200ZM686 314h228v14h-228Z" fill={V("stone")} />
      <path d="M716 176H884V300H716Z" fill={V("glow")} opacity=".45" />
      {[712, 754, 832, 874].map((x) => <g key={x}><path d={`M${x} 172h14v128h-14Z`} fill={V("stone")} /><path d={`M${x + 9} 172h5v128h-5Z`} fill={V("stone2")} /></g>)}
      <path d="M704 160C704 60 896 60 896 160Z" fill={V("stone")} /><path d="M800 85C880 85 896 120 896 160H842C846 120 830 94 800 85Z" fill={V("stone2")} />
      <path d="M696 158H904V174H696Z" fill={V("stone")} /><path d="M696 168H904V174H696Z" fill={V("gold")} /><path d="M800 60V90" stroke={V("gold")} strokeWidth="4" /><circle cx="800" cy="58" r="7" fill={V("gold")} />
      {range(9).map((i) => <Blossom key={i} x={712 + i * 22} y={174 + Math.sin((i / 8) * Math.PI) * 14} r={12} turn={i * 20} tone={i % 2 ? "a" : "b"} />)}
      <path d="M-3200 350C-1000 300 0 330 800 326S2600 300 4800 350V480H-3200Z" fill={V("lawn")} />
      <path d="M770 328H830C850 366 900 400 960 480H640C700 400 750 366 770 328Z" fill={V("stone")} /><path d="M830 328C850 366 900 400 960 480H920C870 400 838 366 822 328Z" fill={V("stone2")} />
      {[-1, 1].map((m) => range(70).map((i) => {
        const x = 800 + m * (72 + i * 34), y = 374 + ((i * 13) % 11);
        return <g key={`${m} ${i}`}><circle cx={x + m * 60} cy={y + 28} r="30" fill={V(i % 2 ? "leaf" : "leaf2")} /><Blossom x={x + m * 60} y={y + 8} r={17} turn={i * 40} tone={i % 3 ? "a" : "b"} /><Blossom x={x + m * 72} y={y + 34} r={15} turn={i * 25} tone={i % 2 ? "b" : "a"} /></g>;
      }))}
    </svg>
  );
}

const Blush = () => (
  <>
    <svg viewBox="0 0 400 400" className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-60 h-auto" style={size(72, 90)}><circle cx="200" cy="200" r="198" fill={V("glow")} opacity=".32" /><circle cx="200" cy="200" r="150" fill={V("glow")} opacity=".45" /></svg>
    <Garden />
    <Branch className="left-0" /><Branch className="right-0 -scale-x-100" />
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      {range(16).map((i) => <path key={i} transform={`translate(${i % 2 ? 290 + ((i * 61) % 420) : (i % 4 ? 20 : 790) + ((i * 71) % 190)} ${i % 2 ? 650 + ((i * 37) % 60) : 330 + ((i * 97) % 380)}) rotate(${i * 53})`} d="M0 0C6 -9 15 -7 15 0C15 6 6 7 0 0Z" fill={V(i % 2 ? "a" : "b")} />)}
    </svg>
  </>
);

const Emerald = ({ frame }) => <><Palace />{frame && <ArchFrames />}</>;
const SCENES = { romance: Romance, emerald: Emerald, midnight: Midnight, coastal: Coastal, blush: Blush, ...EVENT_SCENES, ...OCCASION_SCENES, mandap: WeddingScene };

// Fills its parent, which must be positioned. `frame` adds the border drawn around the couple's names.
export default function ThemeScene({ theme, colors, frame = false, className = "" }) {
  const Art = SCENES[theme] || Romance;
  if (theme === "emerald" && !frame) return <Scene colors={colors} className={className} />;
  return (
    <div aria-hidden="true" data-testid="scene" className={`scene absolute inset-0 overflow-hidden ${className}`}
      style={{ ...colors, background: "linear-gradient(var(--s-sky), var(--s-sky2) 62%, var(--s-sky3))" }}>
      <Art frame={frame} />
    </div>
  );
}

const ORNAMENTS = {
  romance: <><Leaf x={92} y={26} turn={186} size={0.8} /><Leaf x={128} y={26} turn={-6} size={0.8} /><RedRose x={110} y={24} r={21} /></>,
  mandap: WEDDING_ORNAMENT,
  emerald: <Lotus x={110} y={45} />,
  midnight: <>{range(9).map((i) => <path key={i} d={`M110 44L${110 + 40 * Math.cos((i * Math.PI) / 8)} ${44 - 40 * Math.sin((i * Math.PI) / 8)}`} stroke={V("gold")} strokeWidth="2" />)}<path d="M96 44A14 14 0 0 1 124 44Z" fill={V("gold")} /></>,
  coastal: <><path d="M110 44C92 44 82 32 84 20C90 10 100 6 110 6S130 10 136 20C138 32 128 44 110 44Z" fill={V("shell")} stroke={V("gold2")} strokeWidth="2" /><path d="M110 43V8M108 43L96 11M112 43L124 11M106 43L86 21M114 43L134 21" stroke={V("gold2")} strokeWidth="1.6" /></>,
  blush: <><Leaf x={96} y={28} turn={200} size={0.7} /><Leaf x={124} y={28} turn={-20} size={0.7} /><Blossom x={92} y={28} r={12} tone="a" /><Blossom x={128} y={28} r={12} tone="a" /><Blossom x={110} y={24} r={19} tone="petal" /></>,
};

// The small ornament above headings.
export function ThemeCrest({ theme, className = "" }) {
  const y = theme === "emerald" ? 36 : 26;
  return (
    <svg aria-hidden="true" viewBox="0 0 220 48" className={`h-12 w-[220px] ${className}`}>
      <path d={theme === "coastal" ? "M4 26q9 -8 18 0t18 0t18 0M162 26q9 -8 18 0t18 0t18 0" : theme === "midnight" ? "M4 44H64M4 38H52M156 44H216M168 38H216" : `M6 ${y}H70M150 ${y}H214`} fill="none" stroke={V("gold2")} strokeWidth="1.6" strokeLinecap="round" />
      {ORNAMENTS[theme] || EVENT_ORNAMENTS[theme] || OCCASION_ORNAMENTS[theme] || ORNAMENTS.romance}
    </svg>
  );
}
