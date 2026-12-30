// Drawings for the party occasions in lib/ideas.js: one idea each, and no shared parts.
// Used by ThemeScenes.jsx. A card is 540 units wide and 960 tall; the words sit between y = 118 and y = 642.
import { range } from "@/components/Scene";

const unit = (n) => `calc(min(100cqw, 56.25cqh) * ${n / 540})`;
export const ring = (n, draw) => range(n).map((i) => <g key={i} transform={`rotate(${(i * 360) / n})`}>{draw(i)}</g>);

// Pictures that keep one size on tall and wide screens. They may draw past their sides.
const Low = ({ children }) => <svg viewBox="0 0 540 320" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-auto max-w-none overflow-visible" style={{ width: unit(540) }}>{children}</svg>;
const High = ({ children }) => <svg viewBox="0 0 540 120" className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-auto max-w-none overflow-visible" style={{ width: unit(540) }}>{children}</svg>;
const Side = ({ right, flip = right, children }) => <svg viewBox="0 0 270 120" className={`absolute top-0 w-20 h-auto max-w-none overflow-visible ${right ? "right-0" : "left-0"} ${flip ? "-scale-x-100" : ""}`} style={{ width: unit(270) }}>{children}</svg>;
const Sides = ({ children }) => <><Side>{children}</Side><Side right>{children}</Side></>;

/* Diwali: a rangoli of coloured powder, seen from above, with a lamp at its heart. */
export const petal = (from, to, w) => `M0 ${-from}C${w} ${-from - (to - from) * 0.35} ${w * 0.75} ${-to + (to - from) * 0.2} 0 ${-to}C${-w * 0.75} ${-to + (to - from) * 0.2} ${-w} ${-from - (to - from) * 0.35} 0 ${-from}Z`;
export const Rangoli = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {ring(32, (i) => <><path d={petal(236, 290, 17)} fill={i % 2 ? "#ffd23f" : "#ff8fb8"} /><circle cy="-303" r="5" fill="#fff6e0" /></>)}
    <circle r="244" fill="#7a0f52" />
    {ring(48, () => <circle cy="-231" r="5.5" fill="#fff6e0" />)}
    {ring(16, () => <><path d={petal(120, 220, 38)} fill="#12a594" /><path d={petal(134, 204, 22)} fill="#fff6e0" /><path d={petal(146, 192, 11)} fill="#e0218a" /></>)}
    <circle r="138" fill="#ffd23f" /><circle r="130" fill="#c81d6b" />
    {ring(24, () => <circle cy="-120" r="4.5" fill="#ffd23f" />)}
    {ring(8, () => <><path d={petal(30, 112, 40)} fill="#ff9f1c" /><path d={petal(40, 98, 23)} fill="#fff6e0" /><path d={petal(48, 84, 11)} fill="#5b2a9d" /></>)}
    <circle r="42" fill="#7a0f52" /><circle r="36" fill="#ffd23f" />
  </g>
);
const RangoliScene = () => (
  <>
    <Low>
      {[-1, 1].map((m) => <g key={m}><Rangoli x={270 + m * 470} y={330} s={0.6} /><Rangoli x={270 + m * 820} y={330} s={0.75} /></g>)}
      <circle cx="270" cy="330" r="345" fill="#ffd98a" opacity=".16" />
      <Rangoli x={270} y={330} />
      <circle cx="270" cy="256" r="60" fill="#fff0b0" opacity=".5" />
      <path d="M270 196C296 228 291 262 270 266C249 262 244 228 270 196Z" fill="#ff7b00" /><path d="M270 220C283 240 281 260 270 263C259 260 257 240 270 220Z" fill="#fff3b0" />
      <path d="M206 262C222 276 318 276 334 262C334 304 306 320 270 320S206 304 206 262Z" fill="#8a3412" /><path d="M206 262C222 276 318 276 334 262C330 288 210 288 206 262Z" fill="#d9692b" />
      {range(5).map((i) => <circle key={i} cx={234 + i * 18} cy={298 - Math.abs(i - 2) * 2} r="4" fill="#ffd23f" />)}
    </Low>
    <Sides><Rangoli x={0} y={0} s={0.4} /></Sides>
  </>
);

/* Sangeet: the drums, under a mirror-work toran. */
const Tabla = ({ x, metal }) => (
  <g transform={`translate(${x} 0)`}>
    <path d={metal ? "M-62 210C-74 268 -50 304 0 304S74 268 62 210Z" : "M-46 196L-54 304H54L46 196Z"} fill={metal ? "#c9ced6" : "#a5401f"} />
    <path d={metal ? "M18 210H62C74 268 50 304 0 304C26 292 34 256 18 210Z" : "M14 196H46L54 304H20Z"} fill={metal ? "#8f97a5" : "#7a2a12"} />
    {range(7).map((i) => { const a = -45 + i * 15; return <path key={i} d={metal ? `M${a * 1.2} 214L${a * 0.9} 284` : `M${a} 200L${a * 1.1} 292`} stroke="#f7e3b5" strokeWidth="4" />; })}
    <ellipse cy={metal ? 210 : 196} rx={metal ? 64 : 48} ry={metal ? 19 : 15} fill="#7a1238" /><ellipse cy={metal ? 208 : 194} rx={metal ? 54 : 39} ry={metal ? 14 : 11} fill="#fff4da" /><ellipse cx={metal ? 10 : 0} cy={metal ? 209 : 194} rx={metal ? 22 : 17} ry={metal ? 6 : 5} fill="#2b1220" />
  </g>
);
const Drums = () => (
  <>
    <svg viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full overflow-visible"><g transform="translate(0 300)">{ring(24, () => <path d="M0 0L-68 -1300H68Z" fill="#ffd873" opacity=".6" />)}</g></svg>
    <Low>
      <circle cx="270" cy="205" r="185" fill="#e0218a" /><circle cx="270" cy="205" r="164" fill="none" stroke="#ffd873" strokeWidth="4" strokeDasharray="2 13" strokeLinecap="round" /><circle cx="270" cy="205" r="146" fill="#b3126b" />
      <path d="M-1500 278H2040V420H-1500Z" fill="#7a1238" /><path d="M-1500 278H2040V286H-1500Z" fill="#ffd873" />
      {range(60).map((i) => <g key={i} transform={`translate(${-1470 + i * 58} 303)`}><path d="M0 -12L16 0L0 12L-16 0Z" fill={i % 2 ? "#12a594" : "#e0218a"} /><circle r="4" fill="#fff4da" /></g>)}
      <Tabla x={72} metal /><Tabla x={468} />
      {/* the dholak */}
      <path d="M150 128Q270 84 390 128V262Q270 306 150 262Z" fill="#c4521c" /><path d="M150 212Q270 246 390 212V262Q270 306 150 262Z" fill="#8f3510" />
      <path d={`M158 ${130}${range(8).map((i) => `L${172 + i * 28} ${i % 2 ? 122 : 270}`).join("")}`} fill="none" stroke="#fff4da" strokeWidth="5" strokeLinejoin="round" />
      <path d="M252 107Q270 105 288 107V283Q270 285 252 283Z" fill="#12a594" /><path d="M260 106H280V284H260Z" fill="#ffd873" />
      {[[150, -1], [390, 1]].map(([x, m]) => <g key={x}><ellipse cx={x} cy="195" rx="34" ry="74" fill="#7a1238" /><ellipse cx={x + m * 5} cy="195" rx="26" ry="61" fill="#fff4da" /><ellipse cx={x + m * 6} cy="195" rx="11" ry="27" fill="#2b1220" /></g>)}
      {[[140, "#12a594"], [400, "#12a594"]].map(([x, c]) => <g key={x}><path d={`M${x} 262v14`} stroke="#ffd873" strokeWidth="4" /><circle cx={x} cy="280" r="9" fill={c} /><path d={`M${x - 8} 284h16l4 26h-24Z`} fill="#ffd873" /></g>)}
    </Low>
    <High>
      {range(36).map((i) => {
        const x = -1530 + i * 90, c = ["#e0218a", "#12a594", "#7a1238"][i % 3];
        return <g key={i} transform={`translate(${x} 0)`}><path d="M0 0H90L45 82Z" fill={c} /><path d="M14 8H76L45 64Z" fill="none" stroke="#ffd873" strokeWidth="3" /><circle cx="45" cy="28" r="12" fill="#ffd873" /><circle cx="45" cy="28" r="8.5" fill="#eef7fb" /><path d="M39 30L47 21" stroke="#fff" strokeWidth="3" /><circle cx="45" cy="88" r="8" fill="#ffd873" /><path d="M39 94h12l3 18H36Z" fill={c} /></g>;
      })}
      <path d="M-1530 0H2040V8H-1530Z" fill="#7a1238" />
    </High>
  </>
);

/* Mehendi: two open palms, freshly painted. */
export const HENNA = "#6d2413";
const Hand = () => {
  const fingers = [[-34, -146, -48, -232], [-12, -152, -16, -262], [12, -152, 16, -254], [35, -144, 46, -216]];
  return (
    <g>
      <path d="M-46 -100C-66 -116 -84 -136 -100 -164" stroke="#c98757" strokeWidth="30" strokeLinecap="round" fill="none" />
      {fingers.map(([a, b, c, d]) => <path key={a} d={`M${a} ${b + 24}L${c} ${d}`} stroke="#c98757" strokeWidth="25" strokeLinecap="round" />)}
      <path d="M-49 -140C-30 -158 34 -158 49 -138C56 -96 46 -62 33 -42L36 80H-36L-33 -42C-50 -66 -58 -100 -49 -140Z" fill="#c98757" />
      {fingers.map(([a, b, c, d]) => {
        const p = (t) => [a + (c - a) * t, b + (d - b) * t], turn = (Math.atan2(c - a, b - d) * 180) / Math.PI;
        const at = (t) => `translate(${p(t).join(" ")}) rotate(${turn})`;
        return <g key={a}><path d={`M${p(0.86).join(" ")}L${c} ${d}`} stroke={HENNA} strokeWidth="23" strokeLinecap="round" /><path transform={at(0.7)} d="M-12 0H12M-12 -5H12" stroke={HENNA} strokeWidth="2.4" /><path transform={at(0.48)} d="M0 -10L8 0L0 10L-8 0Z" fill={HENNA} /><path transform={at(0.26)} d="M-12 0Q-6 -8 0 0T12 0" stroke={HENNA} strokeWidth="2.4" fill="none" /><circle transform={at(0.12)} r="2.6" fill={HENNA} /></g>;
      })}
      <path d="M-93 -153L-100 -164" stroke={HENNA} strokeWidth="27" strokeLinecap="round" /><path d="M-78 -146L-94 -128M-70 -136L-85 -119" stroke={HENNA} strokeWidth="2.6" />
      <g transform="translate(0 -98)" fill="none" stroke={HENNA} strokeWidth="2.6">
        {ring(12, () => <><path d={petal(20, 36, 7)} /><circle cy="-41" r="2.2" fill={HENNA} stroke="none" /></>)}
        <circle r="19" /><circle r="14" fill={HENNA} />{ring(6, () => <path d={petal(3, 12, 4)} fill="#c98757" stroke="none" />)}
      </g>
      <path d="M-33 -40Q0 -26 33 -40M-33 -33Q0 -19 33 -33" fill="none" stroke={HENNA} strokeWidth="2.6" />
      {range(7).map((i) => <path key={i} transform={`translate(${-27 + i * 9} ${-24 + 4 * Math.sin((i / 6) * Math.PI)})`} d="M0 -5C5 0 4 7 0 10C-4 7 -5 0 0 -5Z" fill={HENNA} />)}
      {["#0f7a4f", "#f2b632", "#c21f4a", "#f2b632", "#0f7a4f", "#f2b632", "#c21f4a", "#0f7a4f"].map((c, i) => <rect key={i} x="-42" y={-4 + i * 10} width="84" height="8.4" rx="4.2" fill={c} />)}
      {range(6).map((i) => <circle key={i} cx={-32 + i * 12.8} cy="30" r="2.6" fill="#fff8df" />)}
    </g>
  );
};
const Vine = () => (
  <g fill="none" stroke={HENNA} strokeWidth="3" strokeLinecap="round">
    <path d="M0 26C40 20 84 30 104 60C118 84 96 106 76 96C60 86 70 66 86 72M26 0C20 44 30 90 60 126C84 152 66 190 40 180C22 170 32 146 50 154" />
    <path d="M150 6C126 14 118 38 134 50C158 62 184 40 176 14C172 2 162 2 150 6ZM150 18C138 24 134 34 142 40C154 46 168 34 164 20" />
    <path d={petal(0, 44, 15)} transform="translate(104 60) rotate(74)" /><path d={petal(0, 44, 15)} transform="translate(60 126) rotate(136)" />
    <path d={petal(0, 34, 12)} transform="translate(56 25) rotate(30)" fill={HENNA} /><path d={petal(0, 34, 12)} transform="translate(27 60) rotate(80)" fill={HENNA} />
    {[[128, 72], [146, 78], [196, 30], [212, 26]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3.4" fill={HENNA} stroke="none" />)}
    <g>{ring(16, () => <><path d={petal(24, 46, 9)} /><circle cy="-54" r="2.6" fill={HENNA} stroke="none" /></>)}<circle r="22" fill={HENNA} /></g>
  </g>
);
const Mehendi = () => (
  <>
    <Low>
      <circle cx="270" cy="240" r="236" fill="#f6f3cf" />
      <g transform="translate(270 240)" fill="none" stroke="#8fae5d" strokeWidth="3">{ring(36, () => <path d={petal(200, 228, 12)} />)}<circle r="198" /></g>
      {[-1, 1].map((m) => range(3).map((i) => <g key={`${m} ${i}`} transform={`translate(${270 + m * (400 + i * 230)} 322)`} fill="none" stroke="#8fae5d" strokeWidth="3">{ring(20, () => <><path d={petal(30, 100, 14)} /><circle cy="-108" r="3" fill="#8fae5d" /></>)}<circle r="28" fill="#8fae5d" /></g>))}
      <g transform="translate(184 262) rotate(-7) scale(.96)"><Hand /></g><g transform="translate(356 262) rotate(7) scale(-.96 .96)"><Hand /></g>
    </Low>
    <Sides><Vine /></Sides>
  </>
);

/* Eid: layers of cut paper, a full crescent and hanging lanterns. */
const onion = (x, y, w) => `M${x - w / 2} ${y}C${x - w * 0.68} ${y - w * 0.42} ${x - w * 0.12} ${y - w * 0.55} ${x} ${y - w * 0.9}C${x + w * 0.12} ${y - w * 0.55} ${x + w * 0.68} ${y - w * 0.42} ${x + w / 2} ${y}Z`;
const minaret = (x, y, w) => `M${x - w / 2} 420V${y}H${x + w / 2}V420ZM${x - w * 0.85} ${y + 34}h${w * 1.7}v9h${-w * 1.7}ZM${x - w * 0.85} ${y - 3}h${w * 1.7}v8h${-w * 1.7}Z${onion(x, y, w * 1.15)}`;
export const Fanous = ({ x, drop, s = 1, c }) => (
  <g transform={`translate(${x} 0)`}>
    <path d={`M0 0V${drop}`} stroke="#0c4a50" strokeWidth="2" />
    <g transform={`translate(0 ${drop}) scale(${s})`}>
      <circle cy="42" r="50" fill="#fff3c4" opacity=".6" />
      <circle cy="-3" r="5" fill="none" stroke="#c98a1b" strokeWidth="3" /><path d="M-17 16C-14 4 -4 4 0 0C4 4 14 4 17 16Z" fill={c} /><path d="M-22 16H22V22H-22Z" fill="#c98a1b" />
      <path d="M-19 22H19L26 48L15 72H-15L-26 48Z" fill={c} /><path d="M-7 26H7L10 48L6 68H-6L-10 48Z" fill="#fff3c4" /><path d="M-14 26L-19 48L-11 68M14 26L19 48L11 68" stroke="#fff3c4" strokeWidth="3" fill="none" />
      <path d="M-17 72H17V78H-17Z" fill="#c98a1b" /><path d="M0 78V98" stroke="#c98a1b" strokeWidth="3" /><circle cy="100" r="4" fill="#c98a1b" />
    </g>
  </g>
);
export const star8 = (r) => `M0 ${-r}L${r * 0.29} ${-r * 0.7}L${r * 0.7} ${-r * 0.7}L${r * 0.7} ${-r * 0.29}L${r} 0L${r * 0.7} ${r * 0.29}L${r * 0.7} ${r * 0.7}L${r * 0.29} ${r * 0.7}L0 ${r}L${-r * 0.29} ${r * 0.7}L${-r * 0.7} ${r * 0.7}L${-r * 0.7} ${r * 0.29}L${-r} 0L${-r * 0.7} ${-r * 0.29}L${-r * 0.7} ${-r * 0.7}L${-r * 0.29} ${-r * 0.7}Z`;
const Crescent = () => (
  <>
    <Low>
      <g transform="translate(256 104) rotate(-10)"><path d="M56 -97A112 112 0 1 0 56 97A98 98 0 1 1 56 -97Z" fill="#e2a42a" /></g>
      <g transform="translate(338 66)"><path d={star8(22)} fill="#f3c75a" /><circle r="7" fill="#fff8df" /></g>
      {range(9).map((i) => { const x = -1170 + i * 360; return <g key={i} fill="#8fd0c8"><path d={onion(x, 196, 130)} /><path d={`M${x - 80} 194h160v200h-160Z`} /><path d={minaret(x + 108, 120, 18)} /><path d={minaret(x - 108, 120, 18)} /><path d={onion(x + 180, 236, 74)} /><path d={`M${x + 90} 234h180v180h-180Z`} /></g>; })}
      {range(9).map((i) => { const x = -1350 + i * 360; return <g key={i} fill="#2f9a97"><path d={onion(x - 30, 252, 96)} /><path d={`M${x - 100} 250h200v160h-200Z`} /><path d={onion(x + 46, 252, 50)} /><path d={minaret(x + 98, 172, 17)} /><path d={minaret(x - 104, 188, 15)} /></g>; })}
      <g fill="#0c5b60"><path d={onion(270, 214, 132)} /><path d="M196 210H344V420H196Z" /><path d={onion(168, 250, 58)} /><path d={onion(372, 250, 58)} /><path d="M132 248H408V420H132Z" /><path d={minaret(118, 128, 20)} /><path d={minaret(422, 128, 20)} /><path d="M-1500 292H2040V420H-1500Z" /></g>
      <path d="M270 88V64" stroke="#f3c75a" strokeWidth="4" /><circle cx="270" cy="92" r="6" fill="#f3c75a" />
      <path d="M190 210H350V217H190ZM128 248H196V254H128ZM344 248H412V254H344ZM-1500 292H2040V298H-1500Z" fill="#f3c75a" />
      {[[270, 306, 27, 76], [220, 306, 13, 46], [320, 306, 13, 46], [164, 300, 12, 34], [376, 300, 12, 34]].map(([x, y, w, h]) => <path key={x} d={`M${x - w} ${y - 14}V${y - h + w}Q${x - w} ${y - h} ${x} ${y - h - w * 0.5}Q${x + w} ${y - h} ${x + w} ${y - h + w}V${y - 14}Z`} fill="#ffe7a3" />)}
      {range(60).map((i) => <g key={i} transform={`translate(${-1500 + i * 60} 310)`}><path d={star8(8)} fill="#f3c75a" /></g>)}
    </Low>
    <Side><Fanous x={36} drop={150} c="#0f7f83" /><Fanous x={98} drop={34} s={0.72} c="#d0543a" /><Fanous x={164} drop={12} s={0.5} c="#d99a1f" /></Side>
    <Side right><Fanous x={36} drop={96} c="#d0543a" /><Fanous x={98} drop={52} s={0.62} c="#0f7f83" /><Fanous x={164} drop={8} s={0.5} c="#d99a1f" /></Side>
  </>
);

/* New Year's Eve: one minute to midnight. */
export const Ribbon = ({ x, c, n = 5, w = 20 }) => <path d={`M${x} -10${range(n).map((i) => `q${i % 2 ? -w : w} 14 0 28`).join("")}`} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" />;
const Midnight12 = () => (
  <>
    <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full @wide:hidden">
      {range(90).map((i) => [i, (i * 211) % 540, (i * 137 + ((i * i) % 61)) % 700]).filter(([, x, y]) => x < 70 || x > 470 || y < 108).map(([i, x, y]) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 47})`} fill={["#ffd447", "#ff5fa2", "#8fe3ff", "#ffffff"][i % 4]}>{i % 3 ? <rect x="-5" y="-2.5" width="10" height="5" rx="1" /> : <circle r="3.6" />}</g>)}
    </svg>
    <Low>
      <g transform="translate(270 336)">
        {range(29).map((i) => { const a = ((i - 14) * 6.4 * Math.PI) / 180, r = i % 2 ? 350 : 318; return <path key={i} d={`M${282 * Math.sin(a)} ${-282 * Math.cos(a)}L${r * Math.sin(a)} ${-r * Math.cos(a)}`} stroke={i % 2 ? "#ffd447" : "#8fe3ff"} strokeWidth="5" strokeLinecap="round" />; })}
        <circle r="272" fill="#ffd447" /><circle r="256" fill="#0a1668" />
        {ring(40, (i) => <circle cy="-264" r="4.6" fill={i % 2 ? "#fff" : "#c98a10"} />)}
        <circle r="240" fill="#f2f5ff" /><circle r="168" fill="#e2e8fb" />
        {ring(60, (i) => <path d={`M0 -234V${i % 5 ? -224 : -214}`} stroke="#0a1668" strokeWidth={i % 5 ? 2.4 : 6} />)}
        {[["XII", 0], ["I", 30], ["II", 60], ["XI", -30], ["X", -60]].map(([t, a]) => <text key={t} transform={`rotate(${a}) translate(0 -174)`} textAnchor="middle" fill="#0a1668" style={{ font: "400 38px var(--font-heading)" }}>{t}</text>)}
        <path d="M-9 0L-6 -128L0 -146L6 -128L9 0Z" fill="#0a1668" transform="rotate(-1)" /><path d="M-6 0L-4 -190L0 -208L4 -190L6 0Z" fill="#e0246f" transform="rotate(-7)" />
        <circle r="36" fill="#ffd447" /><circle r="26" fill="#0a1668" />
      </g>
      {[-1, 1].map((m) => range(3).map((i) => <g key={`${m} ${i}`} transform={`translate(${270 + m * (430 + i * 210)} ${250 - (i % 2) * 40})`}>{ring(18, (k) => <><path d={`M0 -22V${k % 2 ? -58 : -78}`} stroke={["#ffd447", "#ff5fa2", "#8fe3ff"][i]} strokeWidth="5" strokeLinecap="round" /><circle cy={k % 2 ? -68 : -88} r="4" fill="#fff" /></>)}</g>))}
    </Low>
    <Side><Ribbon x={22} c="#ff5fa2" n={7} /><Ribbon x={64} c="#ffd447" n={4} w={26} /><Ribbon x={116} c="#8fe3ff" n={3} /><Ribbon x={170} c="#ff5fa2" n={2} w={24} /></Side>
    <Side right><Ribbon x={26} c="#8fe3ff" n={6} /><Ribbon x={72} c="#ff5fa2" n={5} w={24} /><Ribbon x={122} c="#ffd447" n={3} /><Ribbon x={176} c="#8fe3ff" n={2} w={24} /></Side>
  </>
);

/* Graduation: the last lesson on the board, books packed up on the ledge. */
const CHALK = { fill: "none", stroke: "#f3f1e4", strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round", opacity: 0.82 };
const Book = ({ x, y, w, c, d, band }) => <g><path d={`M${x} ${y}h${w}v38h${-w}q-12 -19 0 -38Z`} fill={c} /><path d={`M${x + 6} ${y + 6}h${w - 6}v26h${-(w - 6)}q-7 -13 0 -26Z`} fill="#fbf3dc" /><path d={`M${x + 8} ${y + 15}h${w - 8}M${x + 8} ${y + 23}h${w - 8}`} stroke="#d8c8a0" strokeWidth="2" /><path d={`M${x} ${y}h${w * 0.36}v38h${-w * 0.36}q-12 -19 0 -38Z`} fill={d} /><path d={`M${x + w * 0.1} ${y}h9v38h-9ZM${x + w * 0.25} ${y}h9v38h-9Z`} fill={band} /></g>;
const Blackboard = () => (
  <>
    <svg viewBox="0 0 540 960" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">{range(7).map((i) => <path key={i} d={`M${-60 + i * 95} ${180 + ((i * 131) % 420)}q160 -46 300 10`} fill="none" stroke="#fff" strokeWidth="46" strokeLinecap="round" opacity=".025" />)}</svg>
    <Side>
      <g {...CHALK}><path d="M46 116L66 58L86 116M54 96H78M100 74V98M88 86H112" stroke="#ffd95e" strokeWidth="5" /><path d="M140 52L148 70L168 72L153 85L158 104L140 94L122 104L127 85L112 72L132 70Z" transform="translate(66 -14)" /><path d="M34 152H60V178H34ZM34 178L60 152" /></g>
    </Side>
    <Side right flip={false}>
      <g {...CHALK} transform="translate(-22 4)">
        <path d="M206 92C190 82 184 60 200 46C216 34 238 44 238 64C238 78 228 84 226 92ZM207 100H225M210 107H222M212 32V22M182 42L174 35M246 46L254 40M178 66H168M248 72H258" stroke="#ffd95e" />
        <g transform="translate(128 72)"><ellipse rx="34" ry="12" /><ellipse rx="34" ry="12" transform="rotate(60)" /><ellipse rx="34" ry="12" transform="rotate(120)" /><circle r="4" fill="#f3f1e4" /></g>
        <path d="M236 142V176H266M236 172q10 -3 14 -14t14 -15" stroke="#8fd6ff" />
      </g>
    </Side>
    <Low>
      <g {...CHALK}><path d="M70 60q26 -34 52 0M418 58q26 -34 52 0" strokeDasharray="2 11" /></g>
      <path d="M-1500 284H2040V420H-1500Z" fill="#a8692f" /><path d="M-1500 284H2040V294H-1500Z" fill="#d1934f" />
      <Book x={128} y={246} w={284} c="#c43b3b" d="#9c2929" band="#ffd95e" /><Book x={152} y={208} w={244} c="#2f6fc4" d="#22559b" band="#fbf3dc" /><Book x={138} y={170} w={250} c="#eaa51f" d="#c98408" band="#8a2323" />
      {/* the cap */}
      <path d="M200 118V152C216 172 324 172 340 152V118Z" fill="#17181f" /><path d="M200 118V134C230 152 310 152 340 134V118Z" fill="#2b2d38" />
      <path d="M270 50L424 98L270 146L116 98Z" fill="#17181f" /><path d="M270 50L424 98L270 104L116 98Z" fill="#363947" />
      <path d="M270 97Q340 96 392 112V158" fill="none" stroke="#ffd95e" strokeWidth="5" /><circle cx="270" cy="97" r="8" fill="#ffd95e" /><circle cx="392" cy="160" r="8" fill="#ffd95e" /><path d="M385 164H399L404 206H380Z" fill="#ffd95e" /><path d="M388 170V204M394 170V204" stroke="#c98408" strokeWidth="2" />
      {/* an apple, a diploma and chalk */}
      <path d="M76 226C54 212 34 230 40 256C44 276 60 288 76 280C92 288 108 276 112 256C118 230 98 212 76 226Z" fill="#dd4038" /><path d="M92 222C112 226 116 244 110 262C104 280 90 286 80 281C98 270 104 244 92 222Z" fill="#a92a25" /><path d="M76 226Q76 210 86 202" fill="none" stroke="#5a3413" strokeWidth="5" strokeLinecap="round" /><path d="M80 214C92 198 108 202 110 206C102 218 90 220 80 214Z" fill="#6fae4c" />
      <g transform="rotate(-6 470 266)"><rect x="424" y="248" width="92" height="34" rx="17" fill="#fbf3dc" /><ellipse cx="508" cy="265" rx="9" ry="17" fill="#e2d3a8" /><path d="M462 247h14v36h-14Z" fill="#c43b3b" /><circle cx="469" cy="265" r="10" fill="#9c2929" /></g>
      {[[-70, "#fff"], [-130, "#ff9d8a"], [600, "#8fd6ff"], [664, "#ffd95e"], [-290, "#ffd95e"], [810, "#fff"]].map(([x, c]) => <rect key={x} x={x} y="275" width="42" height="10" rx="5" fill={c} />)}
    </Low>
    <div className="absolute inset-0" style={{ border: "solid #a8692f", borderWidth: unit(15), boxShadow: `inset 0 0 0 ${unit(3)} #6b3f17` }} />
  </>
);

/* Garba: dancers inside a border of Kutchi mirror work. */
export const Tile = ({ x, y, i }) => {
  const [a, b] = [["#ff2e88", "#ffc800"], ["#00b8a9", "#ff7a00"], ["#ffc800", "#ff2e88"], ["#ff7a00", "#00b8a9"]][((i % 4) + 4) % 4];
  return <g transform={`translate(${x} ${y})`}><path d="M1 1H45V45H1Z" fill={a} /><path d="M23 3L43 23L23 43L3 23Z" fill="#1a1033" /><path d="M23 3L43 23L23 43L3 23Z" fill="none" stroke={b} strokeWidth="2.5" strokeDasharray="4 2.5" /><circle cx="23" cy="23" r="10.5" fill={b} /><circle cx="23" cy="23" r="7" fill="#dff3fb" /><path d="M19 25L26 18" stroke="#fff" strokeWidth="2.6" /></g>;
};
const Dancer = ({ x, flip, skirt, trim, top, s = 1 }) => (
  <g transform={`translate(${x} 262) scale(${flip ? -s : s} ${s})`}>
    <path d="M-14 -112C-54 -84 -92 -48 -112 -6Q-84 12 -56 0Q-28 14 0 2Q28 14 56 0Q86 10 106 -10C88 -52 52 -86 14 -112Z" fill={skirt} />
    <path d="M-97 -30Q-50 -10 0 -20Q50 -10 91 -34L98 -24Q52 2 0 -8Q-52 2 -103 -20Z" fill={trim} /><path d="M-66 -66Q0 -46 60 -68L68 -58Q0 -34 -74 -57Z" fill={trim} opacity=".85" />
    {range(9).map((i) => <circle key={i} cx={-84 + i * 21} cy={-17 + Math.sin((i / 8) * Math.PI) * 3} r="3.6" fill="#eafaff" />)}
    <path d="M-8 -110C-30 -70 -46 -30 -52 0M0 -110V0M8 -110C30 -70 46 -30 52 0" fill="none" stroke="#1a1033" strokeWidth="2" opacity=".35" />
    <path d="M-14 -112L-19 -150Q0 -162 19 -150L14 -112Z" fill={top} /><path d="M-15 -118H15V-109H-15Z" fill="#ffc800" />
    <path d="M17 -146C40 -150 52 -168 60 -192M-17 -146C-40 -140 -50 -158 -46 -186" fill="none" stroke="#b8713f" strokeWidth="10" strokeLinecap="round" />
    <path d="M42 -166L50 -160M-49 -170H-39" stroke="#ffc800" strokeWidth="12" />
    <path d="M40 -176L92 -214M-66 -176L-24 -212" stroke="#ffc800" strokeWidth="6" strokeLinecap="round" /><path d="M54 -186L60 -191M72 -199L78 -204M-54 -186L-49 -191M-38 -200L-33 -204" stroke="#ff2e88" strokeWidth="7" />
    <path d="M-20 -150C-60 -130 -96 -120 -122 -140C-102 -104 -52 -96 -10 -122Z" fill={trim} />
    <path d="M-5 -164H5V-150H-5Z" fill="#a35f31" /><circle cy="-177" r="15" fill="#b8713f" /><path d="M-15 -174C-18 -196 14 -200 15 -180C6 -186 -6 -186 -15 -174Z" fill="#24140f" /><circle cx="-17" cy="-182" r="8.5" fill="#24140f" /><circle cx="-20" cy="-188" r="4" fill="#fff" /><circle cx="-23" cy="-181" r="3.4" fill="#ff7a00" /><circle cx="10" cy="-170" r="3" fill="#ffc800" />
  </g>
);
const Dandiya = () => {
  const colours = [["#ff2e88", "#ffc800", "#00b8a9"], ["#00b8a9", "#ff7a00", "#ff2e88"], ["#ff7a00", "#ff2e88", "#ffc800"], ["#ffc800", "#ff2e88", "#7a3cff"]];
  return (
    <>
      <Low>
        <ellipse cx="270" cy="262" rx="560" ry="44" fill="#3a1f6b" /><ellipse cx="270" cy="262" rx="430" ry="30" fill="none" stroke="#ffc800" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
        {range(12).map((i) => i - 5).filter((i) => i !== 0 && i !== 1).map((i) => { const [a, b, c] = colours[(i + 8) % 4]; return <Dancer key={i} x={270 + (i - 0.5) * 236} flip={i > 0} skirt={a} trim={b} top={c} s={0.94} />; })}
        <Dancer x={160} skirt="#ff2e88" trim="#ffc800" top="#00b8a9" s={1.02} /><Dancer x={380} flip skirt="#00b8a9" trim="#ff7a00" top="#ff2e88" s={1.02} />
        {range(78).map((i) => <Tile key={i} x={-1524 + i * 46} y={274} i={i} />)}
      </Low>
      <Sides>{range(60).map((i) => <Tile key={i} x={0} y={i * 46} i={i + 1} />)}</Sides>
      <High>{range(78).map((i) => <g key={i}><Tile x={-1524 + i * 46} y={0} i={i} /><path d={`M${-1501 + i * 46} 46v12`} stroke="#ffc800" strokeWidth="2" /><circle cx={-1501 + i * 46} cy="62" r="6" fill={["#ff2e88", "#00b8a9", "#ffc800", "#ff7a00"][i % 4]} /></g>)}</High>
    </>
  );
};

/* Retirement: the open road, as an old travel poster. */
export const Pine = ({ x, y, s }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -90L20 -56H10L28 -28H14L34 0H-34L-14 -28H-28L-10 -56H-20Z" fill="#17433f" />;
const OpenRoad = () => (
  <>
    <Low>
      {[["#ffc27a", 214], ["#ffa25a", 178], ["#f97f4b", 142], ["#e85b43", 106], ["#c93f49", 70]].map(([c, r]) => <circle key={r} cx="270" cy="196" r={r} fill={c} />)}
      <path d="M-1500 190L-1240 96L-1050 170L-820 70L-560 176L-380 92L-190 168L-40 88L90 170L190 104L300 178L420 74L580 172L760 84L960 176L1200 70L1430 172L1700 90L2040 180V420H-1500Z" fill="#8d3b5e" />
      <path d="M420 74L580 172L520 172L446 130L428 146L404 112L378 130ZM-40 88L20 130L-2 128L-22 148L-48 118L-80 128Z" fill="#ffe3c2" />
      <path d="M-1500 230Q-1100 150 -760 214T-100 204T330 210T860 200T1400 214T2040 196V420H-1500Z" fill="#2f6f69" />
      {range(26).map((i) => [i, -1400 + i * 134]).filter(([, x]) => x < 70 || x > 450).map(([i, x]) => <Pine key={i} x={x + ((i * 37) % 40)} y={254} s={0.8 + ((i * 7) % 5) * 0.12} />)}
      <Pine x={22} y={262} s={1.25} /><Pine x={74} y={256} s={0.85} /><Pine x={516} y={262} s={1.2} /><Pine x={470} y={254} s={0.75} />
      <path d="M-1500 250H2040V420H-1500Z" fill="#17433f" /><path d="M-1500 262H2040V312H-1500Z" fill="#4a3a48" /><path d="M-1500 287H2040" stroke="#ffe3c2" strokeWidth="5" strokeDasharray="36 26" />
      {/* the van */}
      <g transform="translate(8 0)">
        <rect x="186" y="98" width="62" height="28" rx="5" fill="#a2542d" /><path d="M198 98v28M236 98v28" stroke="#6b3316" strokeWidth="5" /><rect x="252" y="106" width="48" height="20" rx="4" fill="#ffc27a" /><path d="M304 122L352 122" stroke="#e85b43" strokeWidth="12" strokeLinecap="round" />
        <path d="M168 126H366" stroke="#6b3316" strokeWidth="6" strokeLinecap="round" />
        <path d="M156 176C156 144 168 132 194 132H338C370 132 384 156 390 192V206H156Z" fill="#fff3dd" />
        <path d="M150 204H392C398 214 398 240 394 256H150Q144 230 150 204Z" fill="#1fa39a" /><path d="M150 236H396L394 256H150Q147 246 150 236Z" fill="#14756f" /><path d="M148 201H393V209H148Z" fill="#e85b43" />
        {[[172, 48], [228, 48], [284, 40]].map(([x, w]) => <rect key={x} x={x} y="148" width={w} height="42" rx="8" fill="#9fdbe0" />)}<path d="M334 148H346C362 150 370 170 374 190H334Z" fill="#9fdbe0" />
        <path d="M172 148h48v12q-12 8 -24 0q-12 8 -24 0ZM228 148h48v12q-12 8 -24 0q-12 8 -24 0Z" fill="#e85b43" />
        <circle cx="386" cy="222" r="9" fill="#ffe69a" /><path d="M326 210V254M280 210V254M314 224h8" stroke="#14756f" strokeWidth="3" />
        <path d="M372 252h32v9h-32ZM140 252h30v9h-30Z" fill="#fff3dd" />
        {[202, 342].map((x) => <g key={x}><circle cx={x} cy="258" r="27" fill="#241a26" /><circle cx={x} cy="258" r="14" fill="#fff3dd" /><circle cx={x} cy="258" r="6" fill="#e85b43" /></g>)}
      </g>
    </Low>
    <Side><g fill="none" stroke="#fff3dd" strokeWidth="9" strokeLinecap="round"><path d="M-20 44H112M20 62H150M-20 80H74" /></g><path d="M170 92q12 -14 22 0q12 -14 22 0M128 116q8 -10 15 0q8 -10 15 0" fill="none" stroke="#4a1d3a" strokeWidth="4" strokeLinecap="round" /></Side>
    <Side right><g fill="none" stroke="#fff3dd" strokeWidth="9" strokeLinecap="round"><path d="M-20 78H98M10 96H140M-20 60H56" /></g></Side>
  </>
);

/* Pool party: looking straight down from the diving board. */
const Parasol = ({ x, y, r, c }) => <g transform={`translate(${x} ${y})`}><circle cx="10" cy="14" r={r} fill="#04607a" opacity=".25" />{range(12).map((i) => { const a = (i * Math.PI) / 6, b = ((i + 1) * Math.PI) / 6; return <path key={i} d={`M0 0L${r * Math.sin(a)} ${-r * Math.cos(a)}Q${r * 0.99 * Math.sin((a + b) / 2)} ${-r * 0.99 * Math.cos((a + b) / 2)} ${r * Math.sin(b)} ${-r * Math.cos(b)}Z`} fill={i % 2 ? "#fff" : c} />; })}<circle r="9" fill="#ffd23f" /></g>;
export const Float = ({ x, y, r, c, d, children }) => <g transform={`translate(${x} ${y})`}><circle cx="8" cy="12" r={r * 0.72} fill="none" stroke="#04607a" strokeWidth={r * 0.56} opacity=".22" /><circle r={r * 0.72} fill="none" stroke={c} strokeWidth={r * 0.56} /><path d={`M${-r * 0.62} ${-r * 0.5}A${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.1} ${-r * 0.8}`} fill="none" stroke="#fff" strokeWidth={r * 0.07} strokeLinecap="round" opacity=".8" /><path d={`M${r} 0A${r} ${r} 0 0 1 ${-r * 0.7} ${r * 0.71}L${-r * 0.62} ${r * 0.62}A${r * 0.88} ${r * 0.88} 0 0 0 ${r * 0.88} 0Z`} fill={d} opacity=".6" />{children}</g>;
const Splash = () => (
  <>
    <svg viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      {range(17).map((r) => range(8).map((c) => { const x = c * 80 - 20 + (r % 2) * 40, y = r * 60, k = (r * 7 + c * 13) % 5; return <path key={`${r} ${c}`} d={`M${x} ${y + 24}Q${x + 12 + k} ${y - 2} ${x + 38} ${y + k * 2}Q${x + 68} ${y - 4 + k} ${x + 78} ${y + 26}Q${x + 72 - k} ${y + 58} ${x + 40} ${y + 60 - k}Q${x + 8} ${y + 60} ${x} ${y + 24}Z`} fill="none" stroke="#fff" strokeWidth={2 + (k % 3)} opacity=".3" />; }))}
    </svg>
    <High><path d="M-1500 0H2040V30H-1500Z" fill="#fff6e6" />{range(80).map((i) => <path key={i} d={`M${-1500 + i * 45} 0V30`} stroke="#e4cfa9" strokeWidth="2" />)}<path d="M-1500 30H2040V39H-1500Z" fill="#0b7fa0" /></High>
    <Side><Parasol x={52} y={42} r={92} c="#ff4f6d" /></Side><Side right><Parasol x={46} y={34} r={78} c="#ff9b21" /></Side>
    <Low>
      {[[-190, 150, "#ffd23f", "#e0a800"], [730, 130, "#ff4f6d", "#c92a4a"], [-420, 210, "#7ddc6f", "#4aa83e"], [950, 210, "#ff9b21", "#d97800"]].map(([x, y, c, d]) => <Float key={x} x={x} y={y} r={64} c={c} d={d}>{ring(4, () => <path d="M-17 -62H17L12 -28H-12Z" fill="#fff" />)}</Float>)}
      {/* doughnut, watermelon and ball */}
      <Float x={92} y={100} r={66} c="#e9b06a" d="#b97a35"><path d="M0 -62A62 62 0 1 1 -1 -62M0 -30A30 30 0 1 0 1 -30" fill="none" /><circle r="46" fill="none" stroke="#7b3f2a" strokeWidth="25" />{ring(14, (i) => <rect x="-6" y={i % 2 ? -53 : -43} width="12" height="4.6" rx="2.3" transform={`rotate(${i * 50} 0 -46)`} fill={["#ffd23f", "#ff4f6d", "#fff", "#7ddc6f"][i % 4]} />)}</Float>
      <g transform="translate(454 92) rotate(24)"><path d="M-66 -20H66A66 66 0 0 1 -66 -20Z" transform="translate(8 12)" fill="#04607a" opacity=".22" /><path d="M-68 -22H68A68 68 0 0 1 -68 -22Z" fill="#2f9e4f" /><path d="M-59 -22H59A59 59 0 0 1 -59 -22Z" fill="#e9f7d4" /><path d="M-52 -22H52A52 52 0 0 1 -52 -22Z" fill="#ff4f6d" />{[[-30, -8], [-10, -10], [12, -8], [32, -10], [-16, 10], [6, 12]].map(([x, y]) => <path key={x} d={`M${x} ${y}q5 6 0 10q-5 -4 0 -10Z`} fill="#3a1220" />)}</g>
      {/* the flamingo */}
      <Float x={270} y={176} r={98} c="#ff7fa8" d="#e04a7d">
        <path d="M-70 38C-116 46 -132 18 -126 -2C-112 8 -92 6 -76 8Z" fill="#ff5f92" />
        <path d="M58 -46C92 -78 52 -96 66 -126C76 -146 108 -140 110 -116" transform="translate(6 10)" stroke="#04607a" opacity=".2" strokeWidth="24" fill="none" strokeLinecap="round" />
        <path d="M56 -44C94 -76 50 -96 64 -128C74 -148 106 -142 108 -118" stroke="#ff7fa8" strokeWidth="25" fill="none" strokeLinecap="round" />
        <path d="M96 -116L122 -118C126 -100 118 -86 104 -80C106 -94 100 -102 96 -116Z" fill="#fff" /><path d="M119 -101C119 -92 113 -84 104 -80C106 -88 105 -94 103 -99Z" fill="#22283a" /><circle cx="101" cy="-128" r="4.5" fill="#22283a" />
      </Float>
      <g transform="translate(470 226)"><circle cx="7" cy="10" r="38" fill="#04607a" opacity=".22" /><circle r="38" fill="#fff" />{["#ff4f6d", "#ffd23f", "#1c8fd6"].map((c, i) => <path key={c} transform={`rotate(${i * 120} -6 -8)`} d="M-6 -8Q12 -32 2 -44Q22 -44 34 -22Q16 -18 -6 -8Z" fill={c} />)}<circle cx="-6" cy="-8" r="6" fill="#fff" /></g>
      {/* the edge, a towel and sandals */}
      <path d="M-1500 268H2040V278H-1500Z" fill="#0b7fa0" /><path d="M-1500 278H2040V420H-1500Z" fill="#fff6e6" />{range(80).map((i) => <path key={i} d={`M${-1500 + i * 45} 278V420`} stroke="#e4cfa9" strokeWidth="2" />)}
      {[70, 98].map((x) => <g key={x} transform={`rotate(${x === 70 ? -6 : 6} ${x} 300)`}><rect x={x - 10} y="282" width="20" height="40" rx="10" fill="#ffd23f" /><path d={`M${x} 290L${x - 8} 304M${x} 290L${x + 8} 304`} stroke="#ff4f6d" strokeWidth="4" strokeLinecap="round" /></g>)}
    </Low>
  </>
);

/* Farewell: an airmail envelope, ready to go. */
const Stamp = ({ x, y, turn, w = 82, h = 96, bg, children }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fffdf6" stroke="#fffdf6" strokeWidth="9" strokeDasharray="0.1 11" strokeLinecap="round" /><rect x={-w / 2 + 7} y={-h / 2 + 7} width={w - 14} height={h - 14} fill={bg} />{children}</g>;
const Airmail = () => (
  <>
    <div className="absolute inset-0" style={{ background: `repeating-linear-gradient(-45deg, #c8313a 0 ${unit(20)}, #fffaf0 ${unit(20)} ${unit(34)}, #1f4e8c ${unit(34)} ${unit(54)}, #fffaf0 ${unit(54)} ${unit(68)})` }}>
      <div className="absolute" style={{ inset: unit(18), background: "linear-gradient(#ecd3a6, #dfbd86)" }} />
    </div>
    <Side>
      <g fill="none" stroke="#1f4e8c" strokeWidth="3" opacity=".75" transform="translate(88 82) rotate(-10)"><circle r="46" /><circle r="32" /><path d="M-23 -5H23M-23 7H23" /><path d="M50 -20q11 -9 22 0t22 0t22 0M52 -4q11 -9 22 0t22 0t22 0M50 12q11 -9 22 0t22 0t22 0" /><path d="M0 -44V-34M0 44V34M44 0H34M-44 0H-34M31 -31L24 -24M-31 31L-24 24" /></g>
    </Side>
    <Side right flip={false}>
      <Stamp x={122} y={78} turn={-7} w={70} h={82} bg="#e9b949"><path d="M-22 22L0 -24L22 22ZM-16 22" fill="#c8313a" /><path d="M-9 -4H9M-15 9H15" stroke="#fffdf6" strokeWidth="4" /><circle cx="14" cy="-20" r="6" fill="#fffdf6" /></Stamp>
      <Stamp x={202} y={84} turn={5} bg="#2c7fb0"><path d="M-26 8L26 -18L6 24L-2 10Z" fill="#fffdf6" /><path d="M-2 10L26 -18L-8 14V26Z" fill="#bcd9ea" /><path d="M-24 28H24" stroke="#fffdf6" strokeWidth="3" /></Stamp>
    </Side>
    <Low>
      {/* the paper plane and its loop */}
      <path d="M-60 210C40 240 118 190 100 122C88 82 38 92 48 130C62 178 190 140 262 74C300 40 350 26 392 30" fill="none" stroke="#1f4e8c" strokeWidth="4" strokeDasharray="3 13" strokeLinecap="round" />
      <g transform="translate(446 34) rotate(8)"><path d="M-58 -10L60 -34L12 34L-8 10Z" fill="#fffdf6" /><path d="M-8 10L60 -34L-22 2L-26 32Z" fill="#c9d8e6" /><path d="M-26 32L-8 10L4 22Z" fill="#93abc2" /></g>
      {/* the cases */}
      <ellipse cx="282" cy="300" rx="190" ry="10" fill="#8a6a3a" opacity=".35" />
      <path d="M236 124V104Q236 92 248 92H316Q328 92 328 104V124" fill="none" stroke="#5a2b16" strokeWidth="11" /><rect x="138" y="120" width="288" height="178" rx="20" fill="#1c6b72" /><path d="M138 238H426V278Q426 298 406 298H158Q138 298 138 278Z" fill="#134e54" />
      <path d="M176 120h22v178h-22ZM366 120h22v178h-22Z" fill="#b5652c" />{[187, 377].map((x) => <rect key={x} x={x - 14} y="158" width="28" height="22" rx="4" fill="none" stroke="#f0c75e" strokeWidth="5" />)}
      {[[138, 120, 0], [426, 120, 90], [426, 298, 180], [138, 298, 270]].map(([x, y, a]) => <path key={a} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 40V20Q0 0 20 0H40Q34 34 0 40Z" fill="#b5652c" />)}
      <circle cx="246" cy="178" r="32" fill="#f0c75e" /><path d="M246 152L252 170L271 171L256 182L261 200L246 190L231 200L236 182L221 171L240 170Z" fill="#c8313a" />
      <g transform="rotate(9 318 214)"><rect x="278" y="188" width="80" height="50" rx="6" fill="#fffdf6" /><path d="M284 230L304 206L318 222L330 210L352 230Z" fill="#3e9a6a" /><circle cx="338" cy="202" r="6" fill="#e9843a" /></g>
      <g transform="rotate(-8 244 250)"><rect x="212" y="232" width="62" height="38" rx="19" fill="#c8313a" /><path d="M226 252L262 242L248 262L240 254Z" fill="#fffdf6" /></g>
      <path d="M84 208V196Q84 188 92 188H122Q130 188 130 196V208" fill="none" stroke="#5a2b16" strokeWidth="8" /><rect x="52" y="206" width="112" height="92" rx="14" fill="#c8313a" /><path d="M52 262H164V284Q164 298 150 298H66Q52 298 52 284Z" fill="#982129" /><path d="M52 236H164V244H52Z" fill="#f0c75e" /><rect x="98" y="230" width="20" height="20" rx="4" fill="#fffdf6" />
      <path d="M388 176L414 262" stroke="#5a2b16" strokeWidth="3" /><g transform="translate(424 270) rotate(-14)"><path d="M-20 -16L0 -28L20 -16V26H-20Z" fill="#fffaf0" stroke="#c8313a" strokeWidth="3" /><circle cy="-14" r="4" fill="#5a2b16" /><path d="M-10 2H10M-10 11H10" stroke="#1f4e8c" strokeWidth="3" /></g>
    </Low>
  </>
);

export const OCCASION_SCENES = { rangoli: RangoliScene, dholak: Drums, henna: Mehendi, crescent: Crescent, countdown: Midnight12, chalkboard: Blackboard, dandiya: Dandiya, openroad: OpenRoad, splash: Splash, airmail: Airmail };

const at = (s, y = 24) => `translate(110 ${y}) scale(${s})`;
export const OCCASION_ORNAMENTS = {
  rangoli: <Rangoli x={110} y={24} s={0.076} />,
  dholak: <g transform={at(0.26)}><path d="M-120 -60Q0 -100 120 -60V60Q0 100 -120 60Z" fill="#c4521c" /><path d="M-90 -66L-45 78L0 -80L45 78L90 -66" fill="none" stroke="#fff4da" strokeWidth="10" /><ellipse cx="-120" rx="32" ry="66" fill="#7a1238" /><ellipse cx="120" rx="32" ry="66" fill="#7a1238" /></g>,
  henna: <g transform={at(0.42)} fill="none" stroke={HENNA} strokeWidth="5">{ring(12, () => <path d={petal(22, 52, 11)} />)}<circle r="20" fill={HENNA} /></g>,
  crescent: <><path d="M112 4A21 21 0 1 0 130 32A18 18 0 0 1 112 4Z" fill="#c98a1b" /><g transform="translate(126 16)"><path d={star8(8)} fill="#c98a1b" /></g></>,
  countdown: <g transform={at(1)}><circle r="21" fill="#ffd447" /><circle r="17" fill="#f2f5ff" /><path d="M0 2V-13M0 2L-3 -9" stroke="#0a1668" strokeWidth="3" strokeLinecap="round" /></g>,
  chalkboard: <g transform={at(0.28, 28)}><path d="M-56 0V38C-40 56 40 56 56 38V0Z" fill="#2b2d38" /><path d="M0 -62L128 -16L0 30L-128 -16Z" fill="#17181f" /><path d="M0 -16Q70 -16 100 -4V46" fill="none" stroke="#eaa51f" strokeWidth="9" /></g>,
  dandiya: <g strokeLinecap="round" strokeWidth="6"><path d="M88 42L132 6" stroke="#e08a00" /><path d="M132 42L88 6" stroke="#ff2e88" /><circle cx="110" cy="24" r="7" fill="#00a095" stroke="none" /></g>,
  openroad: <g transform={at(1, 36)}><path d="M-24 0A24 24 0 0 1 24 0Z" fill="#ffa25a" /><path d="M-16 0A16 16 0 0 1 16 0Z" fill="#e85b43" /><path d="M-34 0H34" stroke="#17433f" strokeWidth="4" strokeLinecap="round" /></g>,
  splash: <Float x={110} y={24} r={21} c="#ff7fa8" d="#e04a7d" />,
  airmail: <g transform={at(0.38)}><path d="M-58 -10L60 -44L12 44L-8 14Z" fill="#1f4e8c" /><path d="M-8 14L60 -44L-22 4L-26 40Z" fill="#7ea2c8" /></g>,
};
