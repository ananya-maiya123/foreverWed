// The wedding design: velvet curtains, roses, and a couple under a flower mandap between two royal elephants.
import { range } from "@/components/Scene";

const unit = (n) => `calc(min(100cqw, 56.25cqh) * ${n / 540})`;
const GOLD = "#e0ad45", GOLD2 = "#a8741f", RUBY = "#a50f2f", RUBY2 = "#6c0720", ROSE = "#d42547", BLUSH = "#f7c3c0", IVORY = "#fff6e4";
const ring = (n, r, draw) => range(n).map((i) => <g key={i} transform={`rotate(${(i * 360) / n + r})`}>{draw(i)}</g>);

export const Bloom = ({ x, y, r, c = "red", turn = 0 }) => {
  const [a, b, d, e] = { red: ["#7d0a22", "#ab1332", "#d42547", "#ef5a6f"], pink: ["#d98b8f", "#eeaaaa", "#f9cdc8", "#fff0ea"], ivory: ["#d9bd8a", "#eedcb2", "#fbf0d6", "#fffdf6"] }[c];
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 40}) rotate(${turn})`}>
      {ring(6, 0, () => <path d="M0 -6C-24 -14 -25 -42 0 -42C25 -42 24 -14 0 -6Z" fill={a} />)}
      {ring(6, 30, () => <path d="M0 -4C-21 -12 -21 -36 0 -36C21 -36 21 -12 0 -4Z" fill={b} />)}
      {ring(5, 10, () => <path d="M0 -2C-17 -9 -17 -28 0 -28C17 -28 17 -9 0 -2Z" fill={d} />)}
      {ring(5, 44, () => <path d="M-13 -17C-8 -23 8 -23 13 -17" fill="none" stroke={b} strokeWidth="2.4" strokeLinecap="round" />)}
      <circle r="13" fill={e} /><path d="M-9 1A9 9 0 0 1 8 -5M7 4A8 8 0 0 1 -7 6M-4 1A4 4 0 1 1 3 2" fill="none" stroke={b} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
};
const Leaf = ({ x, y, turn, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}><path d="M0 0C10 -18 38 -20 56 0C38 16 12 14 0 0Z" fill="#3c6b46" /><path d="M0 0C20 -2 40 -2 56 0C38 16 12 14 0 0Z" fill="#27503a" /></g>;
const Marigold = ({ x, y, r = 7, c = 0 }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={c ? "#e8860c" : "#f7b51d"} /><circle r={r * 0.62} fill="none" stroke={c ? "#b85f05" : "#d98a08"} strokeWidth={r * 0.28} strokeDasharray={`${r * 0.4} ${r * 0.24}`} /></g>;
const Strand = ({ x, y = 0, n, tip = "red" }) => <g>{range(n).map((i) => (i % 4 === 3 ? <circle key={i} cx={x} cy={y + i * 11} r="6" fill={ROSE} /> : <circle key={i} cx={x} cy={y + i * 11} r="4.6" fill={IVORY} stroke="#e2c991" strokeWidth="1" />))}<Bloom x={x} y={y + n * 11 + 4} r={12} c={tip} /></g>;

const Curtain = () => (
  <g>
    {/* the side fall, gathered by a gold tie */}
    <path d="M-60 0H96C92 150 74 300 22 424C10 430 -60 432 -60 432Z" fill={RUBY} />
    <path d="M58 0H78C72 160 54 300 14 426H4C40 300 56 150 58 0ZM22 0H38C36 160 24 300 -6 428H-16C12 300 22 160 22 0Z" fill={RUBY2} />
    <path d="M96 0C92 150 74 300 22 424" fill="none" stroke={GOLD} strokeWidth="7" /><path d="M86 0C82 148 64 296 14 418" fill="none" stroke={GOLD} strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
    <path d="M-60 438H20C46 500 50 570 40 652H-60Z" fill={RUBY} /><path d="M4 438C28 510 30 580 22 652H8C16 580 10 510 -8 438Z" fill={RUBY2} /><path d="M20 438C46 500 50 570 40 652" fill="none" stroke={GOLD} strokeWidth="6" />
    <path d="M-60 650H42V662H-60Z" fill={GOLD} />{range(9).map((i) => <path key={i} d={`M${-32 + i * 9} 662v13`} stroke={GOLD2} strokeWidth="4" strokeLinecap="round" />)}
    <path d="M-60 418H26Q34 430 26 444H-60Z" fill={GOLD} /><path d="M-60 432H29Q31 438 26 444H-60Z" fill={GOLD2} />
  </g>
);
const Corner = ({ right }) => (
  <svg viewBox="0 0 270 120" className={`absolute top-0 w-20 h-auto max-w-none overflow-visible ${right ? "right-0 -scale-x-100" : "left-0"}`} style={{ width: unit(270) }}>
    <Curtain />
    <Strand x={112} n={9} /><Strand x={138} n={5} tip="pink" /><Strand x={164} n={2} />
    {[[108, 34, 24], [76, 70, 62], [34, 104, 80], [12, 118, 112], [128, 16, -4], [58, 88, 34]].map(([x, y, a], i) => <Leaf key={i} x={x} y={y} turn={a} s={0.9} />)}
    <Bloom x={18} y={22} r={42} /><Bloom x={78} y={18} r={36} c="pink" turn={20} /><Bloom x={26} y={84} r={33} c="ivory" turn={12} /><Bloom x={70} y={62} r={29} turn={40} /><Bloom x={124} y={12} r={27} /><Bloom x={4} y={128} r={25} turn={8} /><Bloom x={160} y={6} r={19} c="ivory" /><Bloom x={104} y={44} r={16} c="ivory" />
    <Bloom x={20} y={431} r={19} /><Bloom x={2} y={420} r={14} c="ivory" />
  </svg>
);

const Elephant = ({ x, s = 1, flip }) => (
  <g transform={`translate(${x} 292) scale(${flip ? -s : s} ${s})`}>
    {/* faces right */}
    <path d="M-66 -92Q-84 -70 -78 -40" fill="none" stroke="#7f8796" strokeWidth="6" strokeLinecap="round" /><path d="M-82 -44L-72 -42L-80 -26Z" fill="#59606e" />
    <path d="M-44 -50H-20V0H-46ZM18 -50H40V0H16Z" fill="#7f8796" />
    <path d="M-70 -70C-74 -122 -30 -136 6 -130C40 -128 56 -108 54 -70L50 -42H-64Z" fill="#a3abb9" />
    <path d="M-66 -62H-38L-36 0H-64ZM26 -62H54L52 0H24Z" fill="#a3abb9" />
    {[[-64, 28], [24, 28]].map(([a, w]) => <g key={a}><path d={`M${a} -16h${w}v7h${-w}Z`} fill={GOLD} /><path d={`M${a + 3} 0a4 5 0 0 1 8 0a4 5 0 0 1 8 0a4 5 0 0 1 8 0Z`} fill={IVORY} /></g>)}
    {/* head and raised trunk */}
    <path d="M40 -118C48 -148 88 -152 100 -124C106 -108 104 -92 112 -80C120 -70 132 -78 130 -92C129 -100 134 -104 140 -100C150 -84 138 -56 116 -58C96 -60 92 -76 84 -80C62 -76 44 -86 40 -118Z" fill="#a3abb9" />
    <path d="M94 -84Q112 -74 122 -84Q110 -66 92 -74Z" fill={IVORY} />
    <path d="M36 -128C14 -124 12 -84 34 -70C54 -74 62 -98 56 -120Z" fill="#8a92a1" /><path d="M38 -120C24 -114 22 -90 36 -80C48 -84 52 -100 48 -114Z" fill="#e9a6a4" />
    <circle cx="82" cy="-112" r="3.6" fill="#241a26" /><path d="M76 -119Q82 -123 88 -119" fill="none" stroke="#59606e" strokeWidth="2" />
    <path d="M58 -140C72 -152 92 -144 98 -128L84 -104C80 -120 70 -130 58 -140Z" fill={RUBY} /><path d="M58 -140C70 -130 80 -120 84 -104" fill="none" stroke={GOLD} strokeWidth="4" /><circle cx="82" cy="-131" r="5" fill={GOLD} /><circle cx="84" cy="-101" r="4" fill={GOLD} />
    {/* the cloth and howdah */}
    <path d="M-52 -130Q-10 -140 26 -130L30 -56Q-10 -46 -56 -56Z" fill={RUBY} /><path d="M-55 -70Q-10 -60 29 -70L30 -56Q-10 -46 -56 -56Z" fill={GOLD} /><path d="M-52 -122Q-10 -132 26 -122" fill="none" stroke={GOLD} strokeWidth="3" />
    <circle cx="-12" cy="-95" r="17" fill="none" stroke={GOLD} strokeWidth="3" /><g transform="translate(-12 -95)">{ring(8, 0, () => <path d="M0 -3C-5 -7 -4 -12 0 -14C4 -12 5 -7 0 -3Z" fill={GOLD} />)}</g>
    {range(9).map((i) => <g key={i}><path d={`M${-51 + i * 9.8} -53v7`} stroke={GOLD2} strokeWidth="2" /><circle cx={-51 + i * 9.8} cy="-43" r="3.6" fill={i % 2 ? ROSE : "#f7b51d"} /></g>)}
    <path d="M-38 -138H14V-128H-38Z" fill={GOLD} /><path d="M-32 -166V-138M8 -166V-138" stroke={GOLD2} strokeWidth="5" /><path d="M-44 -164C-40 -188 -20 -184 -12 -202C-4 -184 16 -188 20 -164Z" fill={ROSE} /><path d="M-12 -202C-4 -184 16 -188 20 -164H4C4 -180 -6 -184 -12 -202Z" fill={RUBY} /><path d="M-46 -166H22V-159H-46Z" fill={GOLD} /><circle cx="-12" cy="-204" r="4" fill={GOLD} />
    {range(6).map((i) => <path key={i} d={`M${-44 + i * 11} -159q5.5 9 11 0Z`} fill="#f7b51d" />)}
  </g>
);

const Bride = () => (
  <g>
    <path d="M-20 -150C-44 -120 -56 -50 -60 -6H-22Z" fill="#c21c3d" />
    <path d="M-13 -96C-36 -66 -54 -36 -60 0Q-30 10 0 4Q30 10 56 0C48 -38 32 -68 13 -96Z" fill={ROSE} /><path d="M-6 -94C-14 -60 -18 -30 -18 4M6 -94C14 -60 18 -30 18 5M0 -94V4" stroke={RUBY} strokeWidth="2" fill="none" />
    <path d="M-57 -14Q-30 -4 0 -9Q30 -4 54 -14L56 0Q30 10 0 4Q-30 10 -60 0Z" fill={GOLD} /><path d="M-48 -34Q0 -20 46 -34" fill="none" stroke={GOLD} strokeWidth="4" />
    {range(7).map((i) => <circle key={i} cx={-33 + i * 11} cy={-46 + (i % 2) * 5} r="2.6" fill={GOLD} />)}
    <path d="M-15 -128Q0 -138 15 -128L13 -94H-13Z" fill={RUBY} /><path d="M-14 -100H14V-93H-14Z" fill={GOLD} />
    <path d="M-15 -124C-26 -112 -24 -96 -2 -94M15 -124C26 -112 26 -101 33 -98" fill="none" stroke="#b8713f" strokeWidth="8" strokeLinecap="round" /><path d="M-18 -101L-10 -92M27 -108L22 -101" stroke={GOLD} strokeWidth="6" />
    <path d="M-4 -140H4V-128H-4Z" fill="#a35f31" /><ellipse cy="-150" rx="12.5" ry="14" fill="#c07c4a" />
    <path d="M-13 -148C-15 -170 15 -170 13 -148C9 -158 4 -161 0 -162C-4 -161 -9 -158 -13 -148Z" fill="#24140f" />
    <path d="M0 -172C-24 -172 -24 -140 -20 -120C-28 -90 -44 -40 -56 -8L-40 -14C-30 -56 -20 -90 -13 -118C-17 -140 -15 -160 0 -163C15 -160 17 -140 14 -122L20 -124C24 -146 22 -172 0 -172Z" fill="#c21c3d" /><path d="M-13 -118C-17 -140 -15 -160 0 -163C15 -160 17 -140 14 -122" fill="none" stroke={GOLD} strokeWidth="3" /><path d="M-13 -118C-20 -90 -30 -56 -40 -14" fill="none" stroke={GOLD} strokeWidth="3.5" />
    <path d="M0 -162V-155" stroke={GOLD} strokeWidth="2.4" /><circle cy="-153" r="2.6" fill={GOLD} /><path d="M-9 -133Q0 -122 9 -133" fill="none" stroke={GOLD} strokeWidth="4" /><path d="M-5 -149q2 2 4 0M2 -149q2 2 4 0" stroke="#24140f" strokeWidth="1.5" fill="none" /><path d="M-3 -142q3 2.5 6 0" stroke="#8f1b2c" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
);
const Groom = () => (
  <g>
    <path d="M-13 -40H-1V-2H-13ZM2 -40H14V-2H2Z" fill="#efe0bd" /><path d="M-17 -4Q-8 -9 0 -3V2H-17ZM1 -4Q10 -9 19 -3V2H1Z" fill={RUBY} />
    <path d="M-19 -134Q0 -146 19 -134L24 -34Q0 -26 -24 -34Z" fill={IVORY} /><path d="M4 -140Q12 -139 19 -134L24 -34Q14 -30 4 -29Z" fill="#ecdcb6" /><path d="M0 -138V-30" stroke={GOLD} strokeWidth="4" /><path d="M-24 -42Q0 -34 24 -42L24 -34Q0 -26 -24 -34Z" fill={GOLD} />
    {range(5).map((i) => <circle key={i} cx={i % 2 ? 12 : -12} cy={-120 + i * 16} r="2.4" fill={GOLD} />)}
    <path d="M-19 -128C-28 -112 -34 -104 -42 -98M19 -128C28 -108 28 -92 22 -76" fill="none" stroke={IVORY} strokeWidth="11" strokeLinecap="round" /><circle cx="-43" cy="-97" r="5" fill="#b8713f" /><circle cx="21" cy="-70" r="5.5" fill="#b8713f" />
    <path d="M12 -140C26 -110 26 -60 20 -14L34 -16C38 -70 34 -116 22 -134Z" fill={ROSE} /><path d="M20 -22L34 -24V-16L20 -14Z" fill={GOLD} /><path d="M-15 -136C-8 -104 8 -104 14 -136" fill="none" stroke={ROSE} strokeWidth="5" strokeDasharray="1 6" strokeLinecap="round" />
    <path d="M-4 -150H4V-136H-4Z" fill="#a35f31" /><ellipse cy="-158" rx="12.5" ry="14" fill="#c07c4a" />
    <path d="M-16 -162C-20 -186 18 -190 17 -162C8 -170 -6 -170 -16 -162Z" fill={RUBY} /><path d="M-15 -166C-6 -178 8 -180 16 -172M-13 -174C-6 -182 4 -184 12 -180" fill="none" stroke={ROSE} strokeWidth="3" /><path d="M14 -166C26 -160 26 -146 22 -134L16 -138Z" fill={RUBY} /><path d="M0 -172C-6 -186 2 -198 6 -202C10 -192 8 -182 3 -172Z" fill={GOLD} /><circle cx="1" cy="-171" r="4.5" fill={GOLD} /><circle cx="1" cy="-171" r="2" fill="#2f8f6b" />
    <path d="M-6 -157q2 2 4 0M2 -157q2 2 4 0" stroke="#24140f" strokeWidth="1.5" fill="none" /><path d="M-6 -150Q0 -154 6 -150" stroke="#24140f" strokeWidth="2.2" fill="none" /><path d="M-3 -147q3 2 6 0" stroke="#8f1b2c" strokeWidth="1.6" fill="none" />
  </g>
);

const arch = (r) => range(23).map((i) => { const a = Math.PI * (i / 22); return [270 - r * Math.cos(a), 128 - r * 0.92 * Math.sin(a), i]; });
const Mandap = () => (
  <svg viewBox="0 0 540 320" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-auto max-w-none overflow-visible" style={{ width: unit(540) }}>
    <circle cx="270" cy="160" r="190" fill="#ffd98a" opacity=".35" />
    <path d="M-1500 292H2040V420H-1500Z" fill={RUBY2} /><path d="M-1500 292H2040V299H-1500Z" fill={GOLD} />
    {range(90).map((i) => <path key={i} d={`M${-1500 + i * 40} 320v-6q20 -20 40 0v6Z`} fill={i % 2 ? RUBY : "#8a0c28"} stroke={GOLD} strokeWidth="1.5" />)}
    {[-1, 1].map((m) => range(3).map((i) => <g key={`${m} ${i}`}><Elephant x={270 + m * (440 + i * 250)} flip={m > 0} s={0.95} />{range(6).map((k) => <Bloom key={k} x={270 + m * (318 + i * 250 + k * 13)} y={288 - (k % 2) * 13} r={12} c={["red", "ivory", "pink"][k % 3]} />)}</g>))}
    <g transform="translate(270 292) scale(.92) translate(-270 -292)">
    <path d="M158 292V128A112 103 0 0 1 382 128V292Z" fill="#fff0d2" /><path d="M158 292V128A112 103 0 0 1 382 128V292Z" fill="url(#mandap-dots)" />
    <defs><pattern id="mandap-dots" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M11 5L15 11L11 17L7 11Z" fill={GOLD} opacity=".28" /></pattern></defs>
    {/* inner curtains */}
    {[1, -1].map((m) => <g key={m} transform={m > 0 ? undefined : "translate(540 0) scale(-1 1)"}><path d="M158 292V128C162 90 190 50 246 32C236 110 206 160 176 186C186 220 184 260 180 292Z" fill={BLUSH} /><path d="M158 292V128C166 100 180 76 200 58C200 120 184 160 168 184C174 220 172 260 168 292Z" fill="#eda4a6" /><path d="M246 32C236 110 206 160 176 186" fill="none" stroke={GOLD} strokeWidth="3" /><path d="M156 182H180V191H156Z" fill={GOLD} /></g>)}
    {[142, 382].map((x) => <g key={x}><rect x={x} y="120" width="16" height="172" fill={GOLD} /><rect x={x + 10} y="120" width="6" height="172" fill={GOLD2} />{range(12).map((i) => <Marigold key={i} x={x + 8 + (i % 2 ? 5 : -5)} y={130 + i * 13} r={7.5} c={i % 3 === 0} />)}<rect x={x - 6} y="280" width="28" height="13" fill={GOLD} /></g>)}
    {arch(120).filter((p) => p[2] % 2).map(([x, y, i]) => <Leaf key={i} x={x} y={y} turn={180 + (i / 22) * 180} s={0.6} />)}
    {arch(119).map(([x, y, i]) => <Bloom key={i} x={x} y={y} r={i % 2 ? 13 : 17} c={["red", "ivory", "pink", "red"][i % 4]} turn={i * 25} />)}
    {[210, 230, 250, 290, 310, 330].map((x, i) => <g key={x}>{range([3, 4, 3, 3, 4, 3][i]).map((k) => <Marigold key={k} x={x} y={52 - Math.abs(x - 270) * -0.16 + k * 9} r={4.6} c={k % 2} />)}</g>)}
    <path d="M176 284H364V293H176Z" fill={GOLD} /><path d="M190 276H350V285H190Z" fill={RUBY} />
    <g transform="translate(243 274) scale(.98)"><Bride /></g><g transform="translate(317 274) scale(.98)"><Groom /></g>
    </g>
    <Elephant x={64} s={0.88} /><Elephant x={476} s={0.88} flip />
    {[[128, 0], [412, 1]].map(([x]) => <g key={x}><path d={`M${x - 13} 292Q${x - 20} 268 ${x - 9} 258H${x + 9}Q${x + 20} 268 ${x + 13} 292Z`} fill={GOLD} /><path d={`M${x + 2} 292V258H${x + 9}Q${x + 20} 268 ${x + 13} 292Z`} fill={GOLD2} /><Bloom x={x - 8} y={250} r={12} /><Bloom x={x + 9} y={250} r={12} c="ivory" /><Bloom x={x} y={239} r={12} c="pink" /></g>)}
    {range(26).map((i) => <path key={i} transform={`translate(${168 + ((i * 47) % 206)} ${280 + ((i * 7) % 12)}) rotate(${i * 50})`} d="M0 0C3 -5 8 -4 8 0C8 3 3 4 0 0Z" fill={i % 2 ? "#ef5a6f" : BLUSH} />)}
  </svg>
);

export default function WeddingScene() {
  return (
    <>
      <svg className="absolute inset-0 h-full w-full"><defs><pattern id="wedding-jaali" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 4C29 14 32 17 42 23C32 29 29 32 23 42C17 32 14 29 4 23C14 17 17 14 23 4Z" fill="none" stroke={GOLD} strokeWidth="1.2" opacity=".28" /><circle cx="23" cy="23" r="3" fill={GOLD} opacity=".25" /><circle r="3" fill={GOLD} opacity=".25" /><circle cx="46" r="3" fill={GOLD} opacity=".25" /><circle cy="46" r="3" fill={GOLD} opacity=".25" /><circle cx="46" cy="46" r="3" fill={GOLD} opacity=".25" /></pattern></defs><rect width="100%" height="100%" fill="url(#wedding-jaali)" /></svg>
      <Mandap />
      <Corner /><Corner right />
    </>
  );
}
export const WEDDING_ORNAMENT = <><Leaf x={92} y={26} turn={186} s={0.55} /><Leaf x={128} y={26} turn={-6} s={0.55} /><Bloom x={90} y={27} r={12} c="ivory" /><Bloom x={130} y={27} r={12} c="ivory" /><Bloom x={110} y={24} r={20} /></>;
