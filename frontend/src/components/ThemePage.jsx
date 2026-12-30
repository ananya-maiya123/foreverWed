// Carries a theme's drawing down the whole invitation, between the opening picture and the closing one.
// Each theme has a border for both sides, which repeats, and a faint pattern behind the words.
import { useId } from "react";
import { Lotus as Pink, Marigold, Balloon, Firework, Sprig, spark } from "@/components/EventScenes";
import { Fanous, Float, HENNA, Pine, Rangoli, Ribbon, Tile, petal, ring, star8 } from "@/components/OccasionScenes";
import { Blossom, Lantern, RedRose, star } from "@/components/ThemeScenes";
import { Leaf, V, range } from "@/components/Scene";
import { Bloom } from "@/components/WeddingScene";

const GOLD = V("gold"), GOLD2 = V("gold2");
const line = (x, w = 1.5, c = GOLD2) => <path d={`M${x} -10V2000`} stroke={c} strokeWidth={w} fill="none" />;
const diamond = (x, y, w, h) => `M${x} ${y - h}L${x + w} ${y}L${x} ${y + h}L${x - w} ${y}Z`;

// The usual border, and those that must meet the frame of the opening picture.
const WIDE = "clamp(26px, 7vw, 104px)";
const card = (n) => `calc(min(100vw, 56.25vh) * ${n / 540})`;

// h: how tall one repeat is, for a border 100 wide. The left side is drawn; the right is its mirror image.
const SIDES = {
  mandap: { h: 420, draw: () => (
    <>
      <path d="M-5 0H56C58 80 44 160 26 210C44 260 58 340 56 420H-5Z" fill="#a50f2f" />
      <path d="M12 0H22C24 80 18 160 8 210C18 260 24 340 22 420H12C14 340 10 260 0 210C10 160 14 80 12 0ZM36 0H44C46 80 34 160 18 210C34 260 46 340 44 420H36C38 340 28 260 13 210C28 160 38 80 36 0Z" fill="#6c0720" />
      <path d="M56 0C58 80 44 160 26 210C44 260 58 340 56 420" fill="none" stroke="#e0ad45" strokeWidth="5" />
      {range(21).map((i) => <circle key={i} cx="78" cy={10 + i * 20} r={i % 5 === 2 ? 6 : 4} fill={i % 5 === 2 ? "#d42547" : "#fff6e4"} stroke="#e2c991" />)}
      <Bloom x={22} y={210} r={25} /><Bloom x={6} y={184} r={18} c="pink" /><Bloom x={8} y={238} r={17} c="ivory" /><Bloom x={78} y={210} r={14} c="pink" /><Bloom x={78} y={410} r={12} />
    </>
  ) },
  romance: { h: 420, draw: () => (
    <>
      {line(58, 3)}{line(68, 1.2, GOLD)}
      <path d="M58 60C20 120 96 160 58 210C20 260 96 310 58 370" fill="none" stroke={V("leaf2")} strokeWidth="3" />
      {[[42, 100, 200], [72, 134, 20], [76, 170, -20], [40, 250, 160], [76, 290, 30], [70, 330, -30]].map(([x, y, a]) => <Leaf key={y} x={x} y={y} turn={a} size={0.75} />)}
      <Leaf x={40} y={190} turn={230} size={1} /><Leaf x={74} y={232} turn={50} size={1} />
      <RedRose x={52} y={210} r={30} /><RedRose x={28} y={180} r={17} white /><RedRose x={76} y={184} r={13} /><RedRose x={34} y={246} r={15} /><RedRose x={58} y={60} r={14} white /><RedRose x={60} y={370} r={15} />
    </>
  ) },
  midnight: { h: 300, draw: () => (
    <>
      {line(26, 3, GOLD)}{line(36, 1.2, GOLD)}{line(43, 1, GOLD2)}
      <g transform="translate(26 150)">
        <path d="M0 -46L46 0L0 46L-46 0Z" fill={V("near")} stroke={GOLD} strokeWidth="2.5" /><path d="M0 -34L34 0L0 34L-34 0Z" fill="none" stroke={GOLD2} strokeWidth="1.2" /><path d={star(0, 0, 24)} fill={GOLD} />
      </g>
      <path d={star(74, 40, 9)} fill={GOLD} /><path d={star(70, 262, 6)} fill={GOLD} />
    </>
  ) },
  coastal: { h: 320, draw: () => (
    <>
      {[[0, "near"], [16, "mid"], [32, "mid2"]].map(([x, c], i) => <path key={c} d={`M-10 0H${44 - x}q${14 - i * 2} 40 0 80t0 80t0 80t0 80H-10Z`} fill={V(c)} />).reverse()}
      <path d="M58 0q14 40 0 80t0 80t0 80t0 80" fill="none" stroke={GOLD2} strokeWidth="2" /><path d="M64 0q14 40 0 80t0 80t0 80t0 80" fill="none" stroke={GOLD} strokeWidth="1.2" />
      <g transform="translate(-26 10) rotate(90 62 150) scale(1)"><path d="M62 128C44 128 34 116 36 104C42 94 52 90 62 90S82 94 88 104C90 116 80 128 62 128Z" fill={V("shell")} stroke={GOLD2} strokeWidth="2" /><path d="M62 127V92M60 127L48 95M64 127L76 95M58 127L38 105M66 127L86 105" stroke={GOLD2} strokeWidth="1.6" /></g>
    </>
  ) },
  blush: { h: 480, draw: () => (
    <>
      <path d="M8 -10C40 80 4 150 26 240S44 390 8 490M20 90C40 100 52 118 58 140M26 240C46 246 60 266 66 286M30 350C46 350 58 340 66 326" fill="none" stroke={V("bark")} strokeWidth="6" strokeLinecap="round" />
      {[[22, 40, 17], [24, 96, 20], [50, 120, 16], [12, 160, 18], [60, 146, 14], [28, 214, 20], [50, 252, 17], [68, 290, 15], [30, 290, 18], [34, 346, 20], [62, 330, 16], [20, 410, 19], [8, 456, 18], [6, 6, 16]].map(([x, y, r], i) => <g key={y}><Leaf x={x} y={y} turn={i * 67} size={0.6} /><Blossom x={x} y={y} r={r} turn={i * 40} tone={i % 3 ? "a" : "b"} /></g>)}
      <g transform="translate(66 286)"><path d="M0 0V22" stroke={V("bark")} strokeWidth="1.6" /><Lantern x={0} y={22} s={0.8} /></g>
    </>
  ) },
  promise: { h: 360, draw: () => (
    <>
      {line(74, 1.4)}{line(80, 1, GOLD)}
      <Sprig x={34} y={-6} turn={90} s={0.84} n={9} /><Sprig x={34} y={176} turn={90} s={0.84} n={9} />
      {[[34, 6], [34, 186]].map(([x, y]) => <g key={y} transform={`translate(${x} ${y})`}>{range(5).map((i) => <circle key={i} cy="-10" r="10" transform={`rotate(${i * 72})`} fill="#fff" stroke={V("silk2")} />)}<circle r="6" fill={GOLD} /></g>)}
    </>
  ) },
  balloons: { h: 460, draw: () => (
    <>
      <Balloon x={34} y={60} r={27} tone="p1" end={250} /><Balloon x={64} y={196} r={22} tone="p2" end={360} /><Balloon x={26} y={290} r={26} tone="p3" end={455} /><Balloon x={70} y={392} r={18} tone="p4" end={458} />
      {range(12).map((i) => <rect key={i} x="-6" y="-3" width="12" height="6" rx="1" transform={`translate(${8 + ((i * 37) % 86)} ${18 + i * 38}) rotate(${i * 53})`} fill={V(`p${(i % 4) + 1}`)} />)}
    </>
  ) },
  clouds: { h: 460, draw: () => (
    <>
      <path d="M26 -10V470M72 -10V470" stroke={GOLD2} strokeWidth="1.6" />
      {[[26, 50], [72, 270]].map(([x, y]) => <path key={y} transform={`translate(${x} ${y})`} d="M0 -24L7 -8L24 -6L11 6L15 23L0 14L-15 23L-11 6L-24 -6L-7 -8Z" fill={GOLD} stroke={GOLD} strokeWidth="5" strokeLinejoin="round" />)}
      {[[72, 110], [26, 360]].map(([x, y]) => <path key={y} transform={`translate(${x} ${y})`} d="M-30 14A13 13 0 0 1 -22 -8A17 17 0 0 1 8 -14A14 14 0 0 1 26 14Z" fill="#fff" />)}
      <path transform="translate(26 200)" d="M0 20C-30 0 -20 -20 -8 -16Q-2 -14 0 -7Q2 -14 8 -16C20 -20 30 0 0 20Z" fill={V("a")} /><path transform="translate(72 410)" d="M0 20C-30 0 -20 -20 -8 -16Q-2 -14 0 -7Q2 -14 8 -16C20 -20 30 0 0 20Z" fill={V("b")} />
    </>
  ) },
  cradle: { h: 400, draw: () => (
    <>
      <path d="M22 -10V410M64 -10V410" stroke={V("leaf2")} strokeWidth="2" />
      {[22, 64].map((x, k) => range(16).map((i) => { const y = 12 + i * 25; return i % 8 === (k ? 3 : 7) ? <Pink key={`${x} ${y}`} x={x} y={y + 6} s={0.46} /> : i % 4 === (k ? 1 : 2) ? <path key={`${x} ${y}`} d={`M${x} ${y - 7}l-13 12l13 5l13 -5Z`} fill={V("leaf")} /> : <Marigold key={`${x} ${y}`} x={x} y={y} r={13} tone={(i + k) % 2 ? "a" : "c"} />; }))}
    </>
  ) },
  doorway: { width: "7vw", tall: "5vw", h: 72, draw: () => (
    <><path d="M-2 -2H80V80H-2Z" fill={V("wood")} /><path d="M80 -2H101V80H80Z" fill={V("wood2")} /><path d="M14 -2H23V80H14ZM60 -2H66V80H60Z" fill={GOLD} opacity=".75" /><path d={diamond(41, 36, 15, 28)} fill={GOLD} /><path d={diamond(41, 36, 7, 13)} fill={V("ruby")} /></>
  ) },
  champagne: { h: 330, draw: () => (
    <>
      {line(84, 1.4, GOLD)}{line(90, 1)}
      {[[18, 0], [50, 165]].map(([x, o]) => <g key={x}><path d={`M${x} -10V340`} stroke={GOLD2} strokeWidth="1.5" />{range(15).map((i) => { const y = 11 + i * 22; return (i * 22 + 330 - o) % 330 < 22 ? <g key={i}><path d={`M${x} ${y - 20}l11 20l-11 24l-11 -24Z`} fill={V("glass")} /><path d={`M${x} ${y - 20}l11 20l-11 24Z`} fill={GOLD} /></g> : <circle key={i} cx={x} cy={y} r={i % 3 ? 4.5 : 7.5} fill={i % 3 ? GOLD : V("glass")} />; })}</g>)}
    </>
  ) },
  festive: { h: 420, draw: () => (
    <>
      <path d="M0 0Q84 105 0 210Q84 315 0 420" fill="none" stroke={GOLD2} strokeWidth="3.5" />
      {range(12).map((i) => { const t = ((i % 6) + 0.5) / 6, y = Math.floor(i / 6) * 210 + 210 * t, x = 168 * t * (1 - t); return <g key={i} transform={`translate(${x} ${y})`}><circle cy="12" r="17" fill={V("glow")} opacity=".28" /><path d="M0 0C11 10 9 22 0 24C-9 22 -11 10 0 0Z" fill={V(["glow", "p2", "p1"][i % 3])} /></g>; })}
      <Firework x={74} y={208} r={24} tone="gold" tone2="p1" /><Firework x={72} y={412} r={17} tone="p2" tone2="gold" />
    </>
  ) },
  rangoli: { h: 380, draw: () => <><Rangoli x={0} y={110} s={0.29} /><Rangoli x={0} y={300} s={0.19} />{range(5).map((i) => <circle key={i} cx={[70, 84, 60, 78, 66][i]} cy={[24, 206, 232, 366, 214][i]} r="4" fill={["#ffd23f", "#ff8fb8"][i % 2]} />)}</> },
  dholak: { h: 240, draw: () => (
    <>
      <path d="M-2 0H12V240H-2Z" fill="#7a1238" />
      {["#e0218a", "#12a594", "#7a1238"].map((c, i) => <g key={c} transform={`translate(12 ${i * 80})`}><path d="M0 4H4L62 40L4 76H0Z" fill={c} /><path d="M6 16L44 40L6 64Z" fill="none" stroke="#fff4da" strokeWidth="3" /><circle cx="19" cy="40" r="8" fill="#fff4da" /><path d="M62 40H74" stroke={c} strokeWidth="3" /><path d="M72 34L86 30V50L72 46Z" fill={c} /></g>)}
    </>
  ) },
  henna: { h: 360, draw: () => (
    <g fill="none" stroke={HENNA} strokeWidth="3" strokeLinecap="round">
      <path d="M24 0C70 60 70 120 24 180S-10 300 24 360" />
      <path d="M52 62C80 40 98 66 82 82C70 92 58 78 68 70M50 124C78 128 88 156 68 162C54 164 52 146 64 146M10 236C40 226 60 248 46 264C34 274 22 260 32 252M8 304C36 300 58 316 48 332" />
      {[[46, 34, 60], [58, 92, 100], [38, 160, 130], [14, 214, 70], [4, 270, 90], [14, 336, 40]].map(([x, y, a], i) => <path key={y} d={petal(0, 34, 12)} transform={`translate(${x} ${y}) rotate(${a})`} fill={i % 2 ? HENNA : "none"} />)}
      <g transform="translate(24 180)">{ring(14, () => <path d={petal(15, 31, 7)} />)}<circle r="13" fill={HENNA} /></g>
      {[[84, 108], [90, 118], [62, 286], [70, 294], [76, 20]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="3.4" fill={HENNA} stroke="none" />)}
    </g>
  ) },
  crescent: { h: 440, draw: () => (
    <>
      <path d="M-2 0H10V440H-2Z" fill="#0c5b60" /><path d="M10 0H14V440H10Z" fill="#f3c75a" />
      {[["#0f7f83", 46, 0, 0.8], ["#d0543a", 74, 150, 0.6], ["#d99a1f", 44, 280, 0.66]].map(([c, x, y, s]) => <g key={c} transform={`translate(0 ${y})`}><path d={`M12 14H${x}`} stroke="#0c4a50" strokeWidth="2" /><g transform="translate(0 14)"><Fanous x={x} drop={16} s={s} c={c} /></g></g>)}
      {range(11).map((i) => <circle key={i} cx="4" cy={20 + i * 40} r="3" fill="#f3c75a" />)}
    </>
  ) },
  countdown: { h: 280, draw: () => (
    <>
      <Ribbon x={18} c="#ff5fa2" n={11} w={22} /><Ribbon x={52} c="#ffd447" n={11} w={-18} />
      {range(14).map((i) => <g key={i} transform={`translate(${66 + ((i * 29) % 32)} ${10 + i * 20}) rotate(${i * 47})`} fill={["#ffd447", "#ff5fa2", "#8fe3ff", "#ffffff"][i % 4]}>{i % 3 ? <rect x="-6" y="-3" width="12" height="6" rx="1" /> : <circle r="4.4" />}</g>)}
    </>
  ) },
  chalkboard: { width: card(18), h: 400, draw: () => <><path d="M-2 -2H84V402H-2Z" fill="#a8692f" /><path d="M83 -2H102V402H83Z" fill="#6b3f17" /></> },
  dandiya: { width: card(46), h: 400, draw: () => <g transform="scale(2.174)">{range(4).map((i) => <Tile key={i} x={0} y={i * 46} i={i + 1} />)}</g> },
  openroad: { h: 300, draw: () => (
    <>
      <path d="M-2 0H50V300H-2Z" fill="#17433f" /><path d="M-2 0H40V300H-2Z" fill="#4a3a48" /><path d="M20 0V300" stroke="#ffe3c2" strokeWidth="5" strokeDasharray="34 26" />
      <Pine x={66} y={96} s={0.76} /><Pine x={80} y={176} s={0.5} /><Pine x={64} y={270} s={0.62} />
    </>
  ) },
  splash: { h: 420, draw: () => (
    <>
      <path d="M-2 0H34V420H-2Z" fill="#fff6e6" />{range(8).map((i) => <path key={i} d={`M-2 ${i * 52.5}H34`} stroke="#e4cfa9" strokeWidth="2" />)}<path d="M34 0H43V420H34Z" fill="#0b7fa0" />
      {[[70, 90, 27, "#ff4f6d", "#c92a4a"], [74, 230, 22, "#ffd23f", "#e0a800"], [70, 354, 26, "#7ddc6f", "#4aa83e"]].map(([x, y, r, c, d]) => <Float key={y} x={x} y={y} r={r} c={c} d={d}>{ring(4, () => <path d={`M${-r * 0.27} ${-r * 0.97}H${r * 0.27}L${r * 0.19} ${-r * 0.44}H${-r * 0.19}Z`} fill="#fff" />)}</Float>)}
    </>
  ) },
};

// The pattern behind the words: its size in pixels, how strong it is, and one repeat.
const dots = (n, w, h, draw) => range(n).map((i) => <g key={i} transform={`translate(${12 + (((i + 1) * 0.7549) % 1) * (w - 24)} ${12 + (((i + 1) * 0.5698) % 1) * (h - 24)}) rotate(${i * 53})`}>{draw(i)}</g>);
const GROUNDS = {
  mandap: [46, 46, 0.28, <><path d="M23 4C29 14 32 17 42 23C32 29 29 32 23 42C17 32 14 29 4 23C14 17 17 14 23 4Z" fill="none" stroke="#e0ad45" strokeWidth="1.2" />{[[23, 23], [0, 0], [46, 0], [0, 46], [46, 46]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3" fill="#e0ad45" />)}</>],
  romance: [80, 96, 0.17, [[40, 48], [0, 0], [80, 0], [0, 96], [80, 96]].map(([x, y]) => <g key={`${x} ${y}`} transform={`translate(${x} ${y})`} fill={GOLD}><path d="M0 -40C14 -24 14 -12 0 0C-14 -12 -14 -24 0 -40ZM0 40C14 24 14 12 0 0C-14 12 -14 24 0 40Z" /><path d="M4 -2C16 -22 32 -16 28 0C32 16 16 22 4 2ZM-4 -2C-16 -22 -32 -16 -28 0C-32 16 -16 22 -4 2Z" /></g>)],
  emerald: [72, 72, 0.13, <><path d="M36 6L44 28L66 36L44 44L36 66L28 44L6 36L28 28Z" fill="none" stroke={GOLD} strokeWidth="1.4" /><path d="M0 -7L7 0L0 7L-7 0ZM72 -7L79 0L72 7L65 0ZM0 65L7 72L0 79L-7 72ZM72 65L79 72L72 79L65 72Z" fill={GOLD} /></>],
  midnight: [420, 420, 0.5, dots(34, 420, 420, (i) => (i % 9 ? <circle r={0.8 + (i % 4) * 0.4} fill={V("stone")} /> : <path d={star(0, 0, 6)} fill={GOLD} transform={`rotate(${-i * 53})`} />))],
  coastal: [120, 60, 0.35, <path d="M0 15q30 -16 60 0t60 0M-60 45q30 -16 60 0t60 0t60 0" fill="none" stroke={V("mid2")} strokeWidth="1.8" />],
  blush: [380, 420, 0.42, dots(11, 380, 420, (i) => <path d="M0 0C6 -9 15 -7 15 0C15 6 6 7 0 0Z" fill={V(i % 2 ? "a" : "b")} />)],
  promise: [180, 180, 0.2, dots(5, 180, 180, () => <path d="M0 0Q12 -14 30 0Q12 14 0 0ZM30 0H42" fill={V("leaf")} stroke={V("leaf2")} />)],
  balloons: [360, 400, 0.32, dots(18, 360, 400, (i) => <rect x="-6" y="-3" width="12" height="5" rx="1" fill={V(`p${(i % 4) + 1}`)} />)],
  clouds: [360, 360, 0.6, <>{dots(9, 360, 360, (i) => <path d={spark(0, 0, 6 + (i % 3) * 3)} fill="#fff" transform={`rotate(${-i * 53})`} />)}<path transform="translate(250 90)" d="M-40 18A17 17 0 0 1 -28 -10A22 22 0 0 1 10 -18A18 18 0 0 1 34 18Z" fill="#fff" opacity=".6" /><path transform="translate(90 270)" d="M-40 18A17 17 0 0 1 -28 -10A22 22 0 0 1 10 -18A18 18 0 0 1 34 18Z" fill="#fff" opacity=".6" /></>],
  cradle: [90, 90, 0.3, <g fill="none" stroke={GOLD}>{ring(8, () => <path d={petal(5, 20, 5)} />)}</g>, "translate(45 45)"],
  doorway: [80, 80, 0.16, <g fill="none" stroke={GOLD} strokeWidth="1.4">{ring(8, () => <path d={petal(6, 24, 7)} />)}<circle r="4" fill={GOLD} /></g>, "translate(40 40)"],
  champagne: [400, 420, 0.38, dots(24, 400, 420, (i) => <circle r={i % 6 ? 1.6 + (i % 4) : 14 + (i % 4) * 4} fill={i % 2 ? GOLD : V("glow")} opacity={i % 6 ? 0.8 : 0.2} />)],
  festive: [360, 360, 0.7, dots(26, 360, 360, (i) => (i % 8 ? <circle r={1 + (i % 3) * 0.7} fill={V("stone")} /> : <path d={spark(0, 0, 8)} fill={GOLD} transform={`rotate(${-i * 53})`} />))],
  rangoli: [120, 120, 0.22, <g fill="none" stroke="#ffd23f" strokeWidth="1.6">{ring(12, () => <><path d={petal(10, 36, 7)} /><circle cy="-44" r="1.6" fill="#ffd23f" /></>)}<circle r="6" fill="#ffd23f" /></g>, "translate(60 60)"],
  dholak: [160, 120, 0.3, <path d="M0 0L80 60L160 0V40L80 100L0 40ZM0 120L80 180L160 120" fill="#ffe08a" />],
  henna: [130, 130, 0.32, <g fill="none" stroke="#8fae5d" strokeWidth="1.8">{ring(12, () => <path d={petal(10, 40, 8)} />)}<circle r="6" fill="#8fae5d" /></g>, "translate(65 65)"],
  crescent: [84, 84, 0.35, <><path d={star8(26)} fill="none" stroke="#2f9a97" strokeWidth="1.4" /><circle r="4" fill="#2f9a97" /><path d="M26 0H42M-26 0H-42M0 26V42M0 -26V-42" stroke="#2f9a97" strokeWidth="1.4" /></>, "translate(42 42)"],
  countdown: [360, 380, 0.34, dots(20, 360, 380, (i) => (i % 3 ? <rect x="-5" y="-2.5" width="10" height="5" rx="1" fill={["#ffd447", "#ff5fa2", "#8fe3ff"][i % 3]} /> : <circle r="3" fill="#fff" />))],
  chalkboard: [420, 460, 0.13, <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"><path transform="translate(80 70)" d="M0 -24L7 -8L24 -6L11 6L15 23L0 14L-15 23L-11 6L-24 -6L-7 -8Z" /><path transform="translate(300 120)" d="M-26 20H26V-20ZM10 20V10H26" /><circle cx="130" cy="260" r="22" /><path d="M130 260L146 244M320 300c-16 -20 -40 -6 -30 14c8 16 30 24 30 24s22 -8 30 -24c10 -20 -14 -34 -30 -14ZM60 380q14 -20 28 0t28 0t28 0M210 400h30M225 385v30M210 40l22 22M232 40l-22 22" /></g>],
  dandiya: [120, 120, 0.22, <><path d={`${diamond(60, 60, 22, 22)}${diamond(0, 0, 10, 10)}${diamond(120, 0, 10, 10)}${diamond(0, 120, 10, 10)}${diamond(120, 120, 10, 10)}`} fill="none" stroke="#ff2e88" strokeWidth="1.6" /><circle cx="60" cy="60" r="6" fill="#ffc800" />{[[60, 16], [60, 104], [16, 60], [104, 60]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3" fill="#00b8a9" />)}</>],
  openroad: [460, 420, 0.32, <><g fill="none" stroke="#fff3dd" strokeWidth="7" strokeLinecap="round"><path d="M40 80H170M80 98H200M250 290H380M230 308H330" /></g><path d="M300 100q10 -12 18 0q10 -12 18 0M120 330q8 -10 15 0q8 -10 15 0" fill="none" stroke="#4a1d3a" strokeWidth="3" strokeLinecap="round" /></>],
  splash: [160, 120, 0.22, range(2).map((r) => [-1, 0, 1, 2].map((c) => { const x = c * 80 + r * 40, y = r * 60; return <path key={`${r} ${c}`} d={`M${x} ${y + 24}Q${x + 14} ${y - 2} ${x + 40} ${y + 2}Q${x + 68} ${y - 2} ${x + 80} ${y + 24}Q${x + 70} ${y + 56} ${x + 40} ${y + 60}Q${x + 10} ${y + 58} ${x} ${y + 24}`} fill="none" stroke="#fff" strokeWidth="3.5" />; }))],
  airmail: [300, 110, 0.16, <path d="M20 30q14 -12 28 0t28 0t28 0M20 42q14 -12 28 0t28 0t28 0M180 84L240 66L216 100L204 90ZM204 90L240 66" fill="none" stroke="#1f4e8c" strokeWidth="2" />],
};

function Side({ side, id }) {
  const { h, draw, width = WIDE, tall } = side;
  return (
    // Very tall, and cut off at the bottom, so the border keeps its proportions on a page of any length
    <svg viewBox="0 0 100 200000" preserveAspectRatio="xMinYMin slice" className="absolute left-0 top-0 h-full w-[var(--side-tall)] landscape:w-[var(--side)]" style={{ "--side": width, "--side-tall": tall || width }}>
      <defs><pattern id={id} width="100" height={h} patternUnits="userSpaceOnUse">{draw()}</pattern></defs>
      <rect width="100" height="200000" fill={`url(#${id})`} />
    </svg>
  );
}

// Fills its parent, which must be positioned.
export default function ThemePage({ theme }) {
  const id = useId().replace(/:/g, "");
  const [w, h, opacity, ground, transform] = GROUNDS[theme] || GROUNDS.romance;
  let side = <Side side={SIDES[theme] || SIDES.romance} id={`side-${id}`} />;
  // These two follow the frame around the opening picture, line for line.
  if (theme === "emerald") {
    side = (
      <div className="absolute inset-y-0 left-0 w-[4%] landscape:w-[6.6%] border-r-[3px] border-[color:var(--s-gold)] bg-[color:var(--s-frame)]">
        <svg className="h-full w-full"><defs><pattern id={`side-${id}`} width="36" height="36" patternUnits="userSpaceOnUse"><path d="M18 3L22 14L33 18L22 22L18 33L14 22L3 18L14 14Z" fill="none" stroke={GOLD} opacity=".42" /><path d="M0 -4L4 0L0 4L-4 0ZM36 -4L40 0L36 4L32 0ZM0 32L4 36L0 40L-4 36ZM36 32L40 36L36 40L32 36Z" fill={GOLD} opacity=".42" /></pattern></defs><rect width="100%" height="100%" fill={`url(#side-${id})`} /></svg>
        <div className="absolute inset-y-0 -right-3 w-px bg-[color:var(--s-gold)] opacity-75" />
      </div>
    );
  } else if (theme === "airmail") {
    side = <div className="absolute inset-y-0 left-0" style={{ width: card(18), background: `repeating-linear-gradient(-45deg, #c8313a 0 ${card(20)}, #fffaf0 ${card(20)} ${card(34)}, #1f4e8c ${card(34)} ${card(54)}, #fffaf0 ${card(54)} ${card(68)})` }} />;
  }
  return (
    <div aria-hidden="true" data-testid="theme-page" className="absolute inset-0 -z-10 overflow-hidden" style={{ background: "linear-gradient(var(--s-sky2), var(--s-sky))" }}>
      <svg className="absolute inset-0 h-full w-full" opacity={opacity}>
        <defs><pattern id={`ground-${id}`} width={w} height={h} patternUnits="userSpaceOnUse"><g transform={transform}>{ground}</g></pattern></defs>
        <rect width="100%" height="100%" fill={`url(#ground-${id})`} />
      </svg>
      {side}
      <div className="absolute inset-0 -scale-x-100">{side}</div>
    </div>
  );
}
