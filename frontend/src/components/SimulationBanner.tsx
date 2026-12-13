const HAZARD =
  "repeating-linear-gradient(135deg, #e3a72f 0 7px, #141b1c 7px 14px)";

export function SimulationBanner() {
  return (
    <div className="sticky top-0 z-50 bg-banner text-[#f4f1e8]">
      <div className="wrap flex items-center gap-3 py-2 sm:gap-4">
        <span
          aria-hidden="true"
          className="hidden h-6 w-8 shrink-0 rounded-[2px] sm:block"
          style={{ background: HAZARD }}
        />
        <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-bright">
          Simulation
        </span>
        <p className="text-[11px] leading-snug text-[#d8d5c9] sm:text-[12.5px]">
          <strong className="font-semibold text-[#f4f1e8]">
            Historical Storm Replay Simulation Mode
          </strong>
          <span>
            {" "}
            — depths, forecasts and passability are simulated research outputs and
            must not be used as official emergency advisories.
          </span>
        </p>
      </div>
    </div>
  );
}
