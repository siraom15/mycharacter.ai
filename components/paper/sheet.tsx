import { ridge } from "@/lib/paper";

/** A full-width sheet torn top and bottom: dark ink with paper type, or the pear field. */
export function Sheet({
  tone,
  seed,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { tone: "night" | "pear"; seed: number }) {
  const color = tone === "night" ? "var(--color-night)" : "var(--color-accent)";
  const edge = (flip: boolean, s: number) => {
    const clipPath = ridge(s, 34);
    return (
      <div aria-hidden="true" className="relative h-[34px]" style={flip ? { transform: "scaleY(-1)" } : undefined}>
        <div className="absolute inset-0 bg-[var(--color-fringe)]" style={{ clipPath }} />
        <div className="grained absolute inset-x-0 -bottom-px top-[4px]" style={{ clipPath, backgroundColor: color }} />
      </div>
    );
  };
  return (
    <section {...props}>
      {edge(false, seed)}
      <div className={tone === "night" ? "on-night grained" : "on-pear grained"} style={{ backgroundColor: color }}>
        {children}
      </div>
      {edge(true, seed + 5)}
    </section>
  );
}
