// Thân cau với hai dây trầu quấn quanh, ôm lấy một tấm thiệp mẫu.
const CX = 300;
const TRUNK = 104;
const AMP = 92;
const PERIOD = 420;
const TOP = -40;
const BOTTOM = 940;

const angle = (y: number, phase: number) => (y / PERIOD) * Math.PI * 2 + phase;
const vineX = (y: number, phase: number) => CX + AMP * Math.sin(angle(y, phase));

/** Chia dây thành các đoạn nằm trước và nằm sau thân cau. */
function strand(phase: number, front: boolean) {
  let d = "";
  let drawing = false;
  for (let y = TOP; y <= BOTTOM; y += 6) {
    if (Math.cos(angle(y, phase)) >= 0 === front) {
      d += `${drawing ? "L" : "M"}${vineX(y, phase).toFixed(1)} ${y}`;
      drawing = true;
    } else {
      drawing = false;
    }
  }
  return d;
}

type LeafProps = { x: number; y: number; rotate: number; scale: number; light?: boolean };

function Leaf({ x, y, rotate, scale, light }: LeafProps) {
  const [base, shade, vein] = light
    ? ["#4f9468", "#3d7d57", "#a9d3b0"]
    : ["#24634c", "#17483a", "#7fb491"];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M0 0C-14-24-58-20-60 14-62 52-26 78 0 112 26 78 62 52 60 14 58-20 14-24 0 0Z" fill={base} />
      <path d="M0 0C14-24 58-20 60 14 62 52 26 78 0 112Z" fill={shade} />
      <path
        d="M0-16V104M0 18C-16 14-34 20-46 34M0 18C16 14 34 20 46 34M0 44C-12 44-24 52-32 64M0 44C12 44 24 52 32 64"
        fill="none"
        stroke={vein}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>
  );
}

function Nuts({ x, y }: { x: number; y: number }) {
  const nuts = [[-46, 34], [0, 26], [46, 36], [-24, 74], [24, 76], [0, 116]];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-40V80M0-14L-46 20M0-14L46 22M0 24L-24 60M0 24L24 62" stroke="#8b9a3f" strokeWidth="6" fill="none" />
      {nuts.map(([nx, ny]) => (
        <g key={`${nx}${ny}`} transform={`translate(${nx} ${ny})`}>
          <ellipse rx="21" ry="28" fill="#c21f3a" />
          <path d="M4-27C24-20 26 16 4 28 14 10 14-10 4-27Z" fill="#96132a" />
          <path d="M-13-18C-6-30 8-30 14-18 6-13-6-13-13-18Z" fill="#a7b552" />
        </g>
      ))}
    </g>
  );
}

const rings = Array.from({ length: 13 }, (_, i) => TOP + 24 + i * 76);

const backLeaves: LeafProps[] = [
  { x: 210, y: 70, rotate: 62, scale: 1.35, light: true },
  { x: 392, y: 130, rotate: -70, scale: 1.5 },
  { x: 206, y: 300, rotate: 78, scale: 1.45 },
  { x: 398, y: 420, rotate: -82, scale: 1.4, light: true },
  { x: 204, y: 560, rotate: 60, scale: 1.4, light: true },
  { x: 396, y: 690, rotate: -58, scale: 1.45 },
  { x: 208, y: 790, rotate: 72, scale: 1.4 },
];

const frontLeaves: LeafProps[] = [
  { x: 176, y: 214, rotate: 28, scale: 0.95 },
  { x: 440, y: 632, rotate: -24, scale: 1.1, light: true },
  { x: 408, y: 668, rotate: 30, scale: 0.8 },
];

export function BetelArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 600 900"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Dây trầu quấn quanh thân cau, ở giữa là một tấm thiệp cưới mẫu của Minh Anh và Quốc Huy"
    >
      <g fill="none" strokeWidth="13" strokeLinecap="round">
        <path d={strand(0, false)} stroke="#17483a" />
        <path d={strand(Math.PI, false)} stroke="#3d7d57" />
      </g>
      {backLeaves.map((leaf) => (
        <Leaf key={leaf.y} {...leaf} />
      ))}

      <rect x={CX - TRUNK / 2} y={TOP} width={TRUNK} height={BOTTOM - TOP} fill="#d9b8a4" />
      <rect x={CX + 14} y={TOP} width={TRUNK / 2 - 14} height={BOTTOM - TOP} fill="#bf9783" />
      {rings.map((y) => (
        <path key={y} d={`M${CX - TRUNK / 2} ${y}q${TRUNK / 2} 18 ${TRUNK} 0`} fill="none" stroke="#fff1e8" strokeWidth="7" />
      ))}

      <g fill="none" strokeWidth="13" strokeLinecap="round">
        <path d={strand(0, true)} stroke="#17483a" />
        <path d={strand(Math.PI, true)} stroke="#3d7d57" />
      </g>

      <g transform="rotate(-3 300 450)">
        <rect x="146" y="236" width="324" height="452" rx="6" fill="#17483a" opacity=".28" />
        <rect x="134" y="222" width="324" height="452" rx="6" fill="#fffaf8" />
        <rect x="148" y="236" width="296" height="424" rx="3" fill="none" stroke="#c21f3a" strokeWidth="2" />
        <g textAnchor="middle" fill="#0f352a">
          <text x="296" y="312" fontSize="22" className="font-sans">Trân trọng kính mời</text>
          <g className="font-display" fill="#c21f3a" fontSize="50">
            <text x="296" y="390">Minh Anh</text>
            <text x="296" y="438" fontSize="34">&amp;</text>
            <text x="296" y="492">Quốc Huy</text>
          </g>
          <text x="296" y="556" fontSize="22" fontWeight="600" className="font-sans">Chủ nhật, 14.11.2027</text>
          <text x="296" y="622" fontSize="20" className="font-sans">Thiệp mẫu</text>
        </g>
      </g>

      {frontLeaves.map((leaf) => (
        <Leaf key={leaf.y} {...leaf} />
      ))}
      <Nuts x={482} y={122} />
    </svg>
  );
}
