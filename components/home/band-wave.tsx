/** The ground under the hero: far hills and a strip of soil, each a torn sheet. Decorative. */
export function BandWave() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-[72px] w-full">
      <div className="sheet absolute inset-x-0 bottom-[30px] h-[42px]">
        <div className="torn-top h-full w-full bg-[var(--color-hill-1)] [background-image:var(--grain),var(--fibre)]" />
      </div>
      <div className="sheet absolute inset-x-0 bottom-[12px] h-[34px]">
        <div className="torn-top h-full w-full bg-[var(--color-hill-2)] [background-image:var(--grain),var(--fibre)]" />
      </div>
      <div className="sheet absolute inset-x-0 bottom-0 h-[16px]">
        <div className="torn-top h-full w-full bg-kraft [background-image:var(--grain),var(--fibre)]" />
      </div>
    </div>
  );
}
