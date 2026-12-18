import { cn } from "@/lib/utils";
import { ridge } from "@/lib/paper";

type Bloom = "o" | "u" | "x" | "*";
interface PlantSpec {
  /** Where it stands across the width and how high its foot is, both in %. */
  x: number;
  y: number;
  size: number;
  bloom: Bloom;
  color: "pear" | "coral" | "blue" | "leaf";
  tilt?: number;
  flip?: boolean;
  /** Left out on narrow screens, where they would crowd. */
  wide?: boolean;
}

const COLORS = {
  pear: "var(--color-accent-deep)",
  coral: "var(--color-accent-3)",
  blue: "var(--color-accent-2)",
  leaf: "var(--color-bloom)",
};

/** A plant made of type: a letter for the flower, cut paper for the stem and leaf. */
function Plant({ x, y, size, bloom, color, tilt = 0, flip, wide }: PlantSpec) {
  return (
    <svg
      viewBox="0 0 90 170"
      width={size}
      className={cn("plant absolute overflow-visible", wide && "max-md:hidden")}
      style={{ left: `${x}%`, bottom: `${y}%`, rotate: `${tilt}deg` }}
    >
      <g transform={flip ? "translate(90 0) scale(-1 1)" : undefined}>
        <path d="M42 62 L51 61 L50 112 L53 113 L51 170 L41 170 L42 114 L40 113 Z" fill="var(--color-stem)" />
        <path d="M52 132 C74 130 84 114 83 92 L74 91 C74 108 68 118 52 121 Z" fill="var(--color-bloom)" />
      </g>
      <text
        x="46"
        y={bloom === "*" ? 92 : 64}
        textAnchor="middle"
        fontSize={bloom === "*" ? 104 : 84}
        fontWeight="600"
        fill={COLORS[color]}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {bloom}
      </text>
    </svg>
  );
}

const FAR: PlantSpec[] = [
  { x: 8, y: 40, size: 26, bloom: "*", color: "pear", wide: true },
  { x: 20, y: 40, size: 24, bloom: "u", color: "coral" },
  { x: 37, y: 40, size: 24, bloom: "*", color: "coral", wide: true },
  { x: 57, y: 41, size: 24, bloom: "o", color: "blue" },
  { x: 71, y: 42, size: 26, bloom: "u", color: "coral", wide: true },
  { x: 79, y: 42, size: 24, bloom: "o", color: "pear" },
  { x: 94, y: 41, size: 24, bloom: "o", color: "coral", wide: true },
];
const MIDDLE: PlantSpec[] = [
  { x: 10, y: 24, size: 54, bloom: "u", color: "coral", tilt: -4, flip: true },
  { x: 14.5, y: 22, size: 42, bloom: "o", color: "pear", tilt: 2, wide: true },
  { x: 18, y: 26, size: 60, bloom: "*", color: "coral", tilt: 2 },
  { x: 26, y: 23, size: 46, bloom: "o", color: "leaf", wide: true },
  { x: 31, y: 25, size: 54, bloom: "x", color: "blue", tilt: 3 },
  { x: 52, y: 22, size: 46, bloom: "*", color: "pear", wide: true },
  { x: 62, y: 22, size: 44, bloom: "o", color: "leaf", tilt: -3 },
  { x: 73, y: 22, size: 52, bloom: "u", color: "blue", tilt: 2, wide: true },
  { x: 81, y: 22, size: 46, bloom: "o", color: "pear", flip: true },
  { x: 88, y: 24, size: 52, bloom: "*", color: "coral", tilt: -2 },
];
const NEAR: PlantSpec[] = [
  { x: 1, y: 3, size: 74, bloom: "*", color: "pear", tilt: 2 },
  { x: 43, y: 3, size: 76, bloom: "u", color: "coral", tilt: -2 },
  { x: 94, y: 2, size: 62, bloom: "o", color: "blue", tilt: -3, flip: true },
];

function Hill({ color, height, seed, swell }: { color: string; height: number; seed: number; swell?: number }) {
  const clipPath = ridge(seed, swell);
  return (
    <div className="absolute inset-x-0 bottom-0" style={{ height: `${height}%` }}>
      <div className="absolute inset-x-0 -top-[3px] bottom-0 bg-[var(--color-fringe)]" style={{ clipPath }} />
      <div className="grained absolute inset-0" style={{ clipPath, backgroundColor: color }} />
    </div>
  );
}

interface GardenProps {
  /** "full" has far hills behind; "low" is only the ground, for page ends and panels. */
  variant?: "full" | "low";
  plants?: boolean;
  /** Fewer flowers, for small squares. */
  sparse?: boolean;
  seed?: number;
  className?: string;
}

/** Torn-paper hills with flowers made of letters. Decorative; give it a height with className. */
export function Garden({ variant = "full", plants = true, sparse = false, seed = 7, className }: GardenProps) {
  const full = variant === "full";
  const middle = sparse ? MIDDLE.filter((_, i) => i % 3 === 0) : MIDDLE;
  return (
    <div aria-hidden="true" className={cn("pointer-events-none select-none absolute inset-x-0 bottom-0", className)}>
      {full && (
        <>
          <Hill color="var(--color-hill-1)" height={100} seed={seed} swell={34} />
          <Hill color="var(--color-hill-2)" height={80} seed={seed + 11} swell={34} />
          {plants && <div className="opacity-50">{FAR.map((p) => <Plant key={p.x} {...p} />)}</div>}
        </>
      )}
      <Hill color="var(--color-grass)" height={full ? 46 : 100} seed={seed + 23} swell={22} />
      {plants && middle.map((p) => <Plant key={p.x} {...p} {...(full ? {} : { y: p.y + 20, size: p.size * 0.78 })} />)}
      <Hill color="var(--color-leaf)" height={full ? 32 : 68} seed={seed + 37} swell={20} />
      {plants && full && NEAR.map((p) => <Plant key={p.x} {...p} />)}
      <Hill color="var(--color-soil)" height={full ? 10 : 24} seed={seed + 51} swell={26} />
    </div>
  );
}
